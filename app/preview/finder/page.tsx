import type { Metadata } from 'next';
import { HomeFinder } from './home-finder';

export const metadata: Metadata = {
  title: 'Find performance parts',
  robots: { index: false, follow: false },
};

export default HomeFinder;
