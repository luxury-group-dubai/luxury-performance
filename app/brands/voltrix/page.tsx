import type { Metadata } from 'next';
import { productionUploads } from '@/lib/voltrix-access';
import { ColourStudio } from './colour-studio';

export const metadata: Metadata = {
  title: 'Voltrix PPF Colour Visualizer',
  description: 'Preview coloured paint protection film on a studio model and compare it with the original paint.',
  robots: { index: false, follow: true },
};

export default function VoltrixPage() {
  return <ColourStudio siteKey={productionUploads()?.siteKey} />;
}
