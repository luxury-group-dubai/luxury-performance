import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { huracanBank, mergedExhaustJunction, type ExhaustBank, type ExhaustRoute } from './valvetronic-exhaust-routing';
import { editOuterBank } from './valvetronic-exhaust-editing';
import { FINISHED_FRONT_EDITS, FINISHED_REAR_EDITS, FINISHED_REAR_DRIVER, EXHAUST_BANK_OFFSET } from './valvetronic-exhaust-presets';
import { editRearBank } from './valvetronic-exhaust-rear-editing';
import { mapExhaustJoinSurface } from './valvetronic-exhaust-join-surface';
import { buildExhaustPipeFields, exhaustTubeWeldGeometry } from './valvetronic-exhaust-surface';

export interface ExhaustParts {
  grain: Uint8Array;
  tubes: {
    outer: THREE.BufferGeometry;
    inner: THREE.BufferGeometry;
    connections: THREE.BufferGeometry | null;
    burns: THREE.BufferGeometry | null;
    weldField: Uint8Array;
    heatField: Uint8Array;
    tubularSegments: number;
    radialSegments: number;
  }[];
  joins: THREE.BufferGeometry[];
}

export function exhaustBanks() {
  const frontBanks = [1, -1].map(sign => editOuterBank(huracanBank(sign), FINISHED_FRONT_EDITS, sign).bank);
  return frontBanks.map((bank, index) => editRearBank(bank, FINISHED_REAR_EDITS, index ? -1 : 1, FINISHED_REAR_DRIVER));
}

// Tile the tool marks at the original texel density, without shipping 16 MB of noise.
export const grainWidth = 512, grainHeight = 128;
function buildGrain() {
  const grainBytes = new Uint8Array(grainWidth * grainHeight * 4);
  const hash = (n: number) => { const v=Math.sin(n*127.1)*43758.5453; return v-Math.floor(v); };
  const grainCellSize = 128;
  const blend = Array.from({ length: grainCellSize }, (_, i) => THREE.MathUtils.smoothstep(i / grainCellSize, 0, 1));
  for (let y = 0; y < grainHeight; y++) {
    const row = y * grainWidth;
    let left = hash(y * 991);
    for (let x = 0; x < grainWidth; x += grainCellSize) {
      const right = hash(y * 991 + (x / grainCellSize + 1) % (grainWidth / grainCellSize));
      for (let i = 0; i < grainCellSize; i++) {
        const pixel = row + x + i;
        const streak = THREE.MathUtils.lerp(left, right, blend[i]) - .5;
        const fine = hash(pixel) - .5;
        const index = pixel * 4;
        grainBytes[index] = Math.round(128 + streak * 60 + fine * 12);
        grainBytes[index + 1] = grainBytes[index + 2] = Math.round(180 + streak * 36 + fine * 14);
        grainBytes[index + 3] = 255;
      }
      left = right;
    }
  }
  return grainBytes;
}

/** Shared by the offline cinema bake, interactive studio and network fallback. */
export function buildExhaustParts(banks: ExhaustBank[], limited: boolean, cinematic: boolean): ExhaustParts {
  function geometryFor(route: ExhaustRoute, radius: number, radiusAt: (t: number) => number, wall: number) {
    const curve=route.curve,inner=wall>0;
    const density=limited?(inner?16:24):cinematic?48:34;
    const segments=Math.max(limited?(inner?32:48):80,Math.ceil(route.length*density));
    const radialSegments=limited?(inner?12:24):cinematic?64:32;
    const geometry=new THREE.TubeGeometry(curve,segments,radius,radialSegments,false);
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const radial = new THREE.Vector3(), point = new THREE.Vector3();
    for (let i = 0; i <= segments; i++) {
      const t = i / segments, center = curve.getPointAt(t), tangent = curve.getTangentAt(t);
      const delta = .0005, before = Math.max(0, t - delta), after = Math.min(1, t + delta);
      const slope = (radiusAt(after) - radiusAt(before)) / ((after - before) * route.length);
      for (let j=0;j<=radialSegments;j++) {
        const index=i*(radialSegments+1)+j;
        radial.fromBufferAttribute(normal, index);
        point.copy(center).addScaledVector(radial, radiusAt(t) - wall);
        position.setXYZ(index, point.x, point.y, point.z);
        radial.addScaledVector(tangent, -slope).normalize(); normal.setXYZ(index, radial.x, radial.y, radial.z);
      }
    }
    geometry.computeBoundingSphere(); return geometry;
  }
  const records = banks.flatMap(bank => [
    { route: bank.main, radius: .19, radiusAt: bank.radiusAt },
    { route: bank.returning, radius: .228, radiusAt: () => .228 },
  ]).map(({ route, radius, radiusAt }, index) => {
    const geometry = geometryFor(route, radius, radiusAt, 0);
    const fields = buildExhaustPipeFields(route, geometry, index * 1.71);
    return { route, radius, radiusAt, geometry, ...fields };
  });

  const centers: THREE.Vector3[] = [];
  const joins = banks.flatMap((bank, index) => bank.branchJoins.map(join => {
    centers.push(join.main.position);
    const parents = [records[index * 2], records[index * 2 + 1]].map((record, i) => ({
      ...record, t: i ? join.returning.t : join.main.t,
    }));
    return mapExhaustJoinSurface(
      mergedExhaustJunction(parents, join.main.position, limited ? 24 : 34),
      parents.map(parent => ({ ...parent, station: parent.t })),
    );
  }));
  banks[0].merges.forEach(({ position }, i) => {
    centers.push(position);
    const parents = banks.map((bank, index) => ({
      ...records[index * 2], t: bank.merges[i].t,
      offset: new THREE.Vector3(index ? EXHAUST_BANK_OFFSET : -EXHAUST_BANK_OFFSET, 0, 0),
    }));
    joins.push(mapExhaustJoinSurface(
      mergedExhaustJunction(parents, position, limited ? 24 : 34),
      parents.map(parent => ({ ...parent, station: parent.t })),
    ));
  });

  const tubes = records.map(({ route, geometry, radiusAt, radius, seams, burns, weldField, heatField }, index) => {
    function bead(stations: number[], detail: number) {
      if (!stations.length) return null;
      const parts = stations.map((t, i) => exhaustTubeWeldGeometry(route, t, radiusAt, i * 1.37 + (index >= 2 ? 2.4 : 0), detail));
      const result = mergeGeometries(parts, false)!;
      parts.forEach(part => part.dispose());
      return result;
    }
    const clear = (t: number) => centers.every(center => route.curve.getPointAt(t).distanceTo(center) >= .40);
    const heat = burns.map(burn => burn.s / route.length).filter(t => clear(t) && seams.every(seam => Math.abs(t - seam) * route.length >= .045));
    return {
      outer: geometry, inner: geometryFor(route, radius, radiusAt, .014),
      connections: bead(seams.filter(clear), limited ? 96 : 256),
      burns: bead(heat, limited ? 96 : 128), weldField, heatField,
      tubularSegments: geometry.parameters.tubularSegments, radialSegments: geometry.parameters.radialSegments,
    };
  });
  return { grain: buildGrain(), tubes, joins };
}
