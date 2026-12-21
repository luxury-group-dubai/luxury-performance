// Node's native TS loader doesn't read the Next.js @/ path alias.
import { registerHooks } from 'node:module';
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === '@/lib/voltrix-access'
      ? new URL('../lib/voltrix-access.ts', import.meta.url).href : specifier, context);
  },
});
export const { POST } = await import('../app/api/voltrix/route.ts');
hooks.deregister();
