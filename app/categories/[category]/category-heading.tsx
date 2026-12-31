'use client';

import { useSearchParams } from 'next/navigation';
import { categoryVehicle } from '@/lib/shop/category-filters';
import type { Choice } from '@/lib/shop/catalogue-fitments';
import { label } from '@/lib/shop/taxonomy';

export function CategoryHeading({ name, models }: { name: string; models: Choice[] }) {
  const params = useSearchParams();
  const make = params.get('make') ?? '';
  const { generation } = categoryVehicle(make, params.get('model') ?? '', []);
  const model = models.find(option => option.slug === generation[0]);
  return <h1>{make && <span>{label(make)}{model && ' ' + model.name}</span>} {name}</h1>;
}
