import { permanentRedirect } from 'next/navigation';

const destinations = new Map([
  ['novitec-ferrari', '/brands/novitec'],
  ['novitec-mclaren', '/brands/novitec'],
  ['techart-porsche', '/brands/techart'],
  ['fi-exhaust-lamborghini', '/brands/fi-exhaust'],
]);

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const destination = destinations.get(slug);
  if (!destination) return new Response('Not found', { status: 404 });
  permanentRedirect(destination);
}
