import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { TechartCatalogue, cars } from '../catalogue';

type Props = {
  params: Promise<{ model: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getModel(slug: string) {
  if (slug !== '911' && slug !== 'cayenne') notFound();
  return slug;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const model = getModel((await params).model);
  const { filtered, suffix, titleSuffix } = catalogueMetadata(await searchParams);
  return withSharing({
    title: 'TECHART Porsche ' + cars[model].name + ' Parts in Dubai' + titleSuffix,
    description: cars[model].description,
    alternates: { canonical: '/brands/techart/' + model + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  });
}

export default async function TechartModelPage({ params }: Props) {
  return <TechartCatalogue model={getModel((await params).model)} />;
}
