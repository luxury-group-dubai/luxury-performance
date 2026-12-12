// Run npm run bake:exhaust with Node 22.15+ when the Huracán geometry or finish changes.
import ts from 'typescript';
import { registerHooks } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// Reuse the studio geometry source, including its extensionless TypeScript imports.
const hooks = registerHooks({
  load(url, context, next) {
    if (!url.endsWith('.ts')) return next(url, context);
    const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext };
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), { compilerOptions: options });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
  resolve(specifier, context, next) {
    if (specifier.startsWith('./valvetronic-') && !specifier.endsWith('.ts')) specifier += '.ts';
    if (specifier.endsWith('.ts')) return { url: new URL(specifier, context.parentURL).href, shortCircuit: true };
    return next(specifier, context);
  },
});
const { buildExhaustParts, exhaustBanks } = await import('../components/home/valvetronic-exhaust-parts.ts');
hooks.deregister();
await MeshoptEncoder.ready;

function bake(mobile) {
  const { tubes, joins, grain } = buildExhaustParts(exhaustBanks(), mobile, true);
  const chunks = [];
  let offset = 0;
  function append(bytes) {
    const range = [offset, bytes.byteLength];
    chunks.push(bytes);
    offset += bytes.byteLength;
    return range;
  }

  function pack(mesh) {
    if (!mesh) return null;
    // The joins arrive as triangle soup. Keep the material groups and UV splits.
    if (!mesh.index) {
      mesh.deleteAttribute('color'); // uniform white, the shader's default
      mesh = mergeVertices(mesh, 1e-6);
    }
    const { position, normal, uv, exhaustBend } = mesh.attributes;
    const count = position.count;
    const vertices = new Int16Array(count * 10);
    function encode(attribute, start, scale) {
      for (let i = 0; i < count; i++) {
        for (let j = 0; j < attribute.itemSize; j++) {
          const value = Math.round(attribute.array[i * attribute.itemSize + j] * scale);
          if (!Number.isFinite(value) || Math.abs(value) > 32767) throw Error('Exhaust vertex out of range');
          vertices[10 * i + start + j] = value;
        }
      }
    }
    encode(position, 0, 10000);
    encode(normal, 3, 2047);
    encode(uv, 6, 16384);
    if (exhaustBend) encode(exhaustBend, 8, 255);
    const index = mesh.index.array;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    return {
      count, indices: index.length, bend: !!exhaustBend, groups: mesh.groups,
      box: [...mesh.boundingBox.min.toArray(), ...mesh.boundingBox.max.toArray()],
      sphere: [...mesh.boundingSphere.center.toArray(), mesh.boundingSphere.radius],
      vertices: append(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(vertices.buffer), count, 20)),
      triangles: append(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(index.buffer), index.length, index.BYTES_PER_ELEMENT)),
    };
  }

  const header = Buffer.from(JSON.stringify({
    version: 1, mobile, grain: append(grain), joins: joins.map(pack),
    tubes: tubes.map(t => ({
      tubularSegments: t.tubularSegments, radialSegments: t.radialSegments,
      weldField: append(t.weldField), heatField: append(t.heatField),
      outer: pack(t.outer), inner: pack(t.inner), connections: pack(t.connections), burns: pack(t.burns),
    })),
  }));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.byteLength);
  return gzipSync(Buffer.concat([size, header, ...chunks]), { level: 9 });
}

const directory = new URL('../public/models/', import.meta.url);
mkdirSync(directory, { recursive: true });
for (const mobile of [true, false]) {
  const filename = 'huracan-v1-' + (mobile ? 'mobile' : 'desktop') + '.bin';
  const data = bake(mobile);
  writeFileSync(new URL(filename, directory), data);
  console.log(filename, data.length, 'bytes');
}
