import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { ExhaustParts } from './valvetronic-exhaust-parts';

type Range = [offset: number, length: number];
type PackedMesh = {
  count: number; indices: number; bend: boolean;
  box: number[]; sphere: number[];
  groups: THREE.BufferGeometry['groups'];
  vertices: Range; triangles: Range;
};
type PackedTube = {
  tubularSegments: number; radialSegments: number;
  weldField: Range; heatField: Range;
  outer: PackedMesh; inner: PackedMesh;
  connections: PackedMesh | null; burns: PackedMesh | null;
};
type Manifest = {
  version: number; mobile: boolean; grain: Range;
  tubes: PackedTube[]; joins: PackedMesh[];
};

// See scripts/bake-valvetronic-exhaust.mjs. Decode only the requested device tier.
export async function decodeExhaust(response: Response, mobile: boolean, signal: AbortSignal): Promise<ExhaustParts> {
  if (!response.ok || !response.body || !MeshoptDecoder.supported) throw Error('Exhaust asset unavailable');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const [data] = await Promise.all([new Response(stream).arrayBuffer(), MeshoptDecoder.ready]);
  const size = new DataView(data).getUint32(0, true);
  const header: Manifest = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size)));
  if (header.version !== 1 || header.mobile !== mobile || header.tubes.length !== 4 || header.joins.length !== 6) {
    throw Error('Unexpected exhaust asset');
  }
  const read = ([offset, length]: Range) => new Uint8Array(data, size + 4 + offset, length);
  let sliceStart = performance.now();

  async function unpack(part: PackedMesh) {
    // Keep scrolling responsive by yielding between batches of meshes.
    if (performance.now() - sliceStart > 5) {
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      sliceStart = performance.now();
    }
    signal.throwIfAborted();
    const { count, vertices, triangles, indices, box, sphere } = part;
    const packed = new Int16Array(count * 10);
    const index = count > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    MeshoptDecoder.decodeVertexBuffer(new Uint8Array(packed.buffer), count, 20, read(vertices));
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), indices, index.BYTES_PER_ELEMENT, read(triangles));
    const geometry = new THREE.BufferGeometry();
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const bend = part.bend ? new Float32Array(count) : null;
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) {
        position[i * 3 + j] = packed[i * 10 + j] / 10000;
        normal[i * 3 + j] = packed[i * 10 + 3 + j] / 2047;
      }
      uv[i * 2] = packed[i * 10 + 6] / 16384;
      uv[i * 2 + 1] = packed[i * 10 + 7] / 16384;
      if (bend) bend[i] = packed[i * 10 + 8] / 255;
    }
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (bend) geometry.setAttribute('exhaustBend', new THREE.BufferAttribute(bend, 1));
    geometry.groups = part.groups;
    geometry.boundingBox = new THREE.Box3(new THREE.Vector3().fromArray(box), new THREE.Vector3().fromArray(box, 3));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3().fromArray(sphere), sphere[3]);
    return geometry;
  }

  const tubes: ExhaustParts['tubes'] = [];
  for (const tube of header.tubes) {
    tubes.push({
      tubularSegments: tube.tubularSegments, radialSegments: tube.radialSegments,
      weldField: read(tube.weldField), heatField: read(tube.heatField),
      outer: await unpack(tube.outer), inner: await unpack(tube.inner),
      connections: tube.connections && await unpack(tube.connections),
      burns: tube.burns && await unpack(tube.burns),
    });
  }
  const joins = [];
  for (const join of header.joins) joins.push(await unpack(join));
  return { tubes, joins, grain: read(header.grain) };
}
