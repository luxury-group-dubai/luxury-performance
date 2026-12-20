'use client';

import type { MultiMakeBrand } from '@/lib/shop/multi-make-catalogue';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FinderFields, useFinderVisibility } from '@/app/preview/finder/vehicle-form';
import s from '@/app/preview/finder/finder.module.css';

type Option = { key: string; name: string };
type Make = Option & { models: (Option & { versions: Option[] })[] };

type Props = { makes: Make[]; slug: MultiMakeBrand | 'fi-exhaust' };

export function BrandFinder({ makes, slug }: Props) {
  const params = useSearchParams();
  const single = (name: string) => params.getAll(name).length === 1 ? params.get(name) : '';
  const make = makes.find(item => item.key === single('make'));
  const model = make?.models.find(item => item.key === single('model'));
  const version = model?.versions.find(item => item.key === single('version')?.split(':').at(-1));
  const initial = [make?.key ?? '', model?.key ?? '', version?.key ?? ''];
  return <Fields slug={slug} key={initial.join('/')} makes={makes} initial={initial} />;
}

function Fields({ makes, initial, slug }: Props & { initial: string[] }) {
  const finder = useFinderVisibility();
  const [[make, model, version], setValues] = useState(initial);
  const models = makes.find(item => item.key === make)?.models ?? [];
  const versions = models.find(item => item.key === model)?.versions ?? [];
  const query = new URLSearchParams({ make });
  if (model) query.set('model', model);
  if (version) query.set('version', version);

  function choose(index: number, value: string) {
    if (index === 0) {
      const choices = makes.find(item => item.key === value)?.models ?? [];
      const only = choices.length === 1 ? choices[0] : undefined;
      setValues([value, only?.key ?? '', '']);
      return only ? (only.versions.length ? 2 : -1) : 1;
    }
    if (index === 1) {
      setValues([make, value, '']);
      return models.find(item => item.key === value)?.versions.length ? 2 : -1;
    }
    setValues([make, model, value]);
    return -1;
  }

  return <div ref={finder} className={s.finder} data-catalogue="">
    <div className={s.catalogueIntro}>
      <h2 className={s.catalogueTitle}>Find your car</h2>
      <p>{slug === 'capristo' ? 'See compatible parts.' : 'See compatible exhausts.'}</p>
    </div>
    <FinderFields href={make ? '/brands/' + slug + '?' + query + '#parts' : undefined}
      prefetch={false} select={choose} fields={[
        { name: 'Make', key: make, options: makes, all: 'All makes', allowAll: false },
        { name: 'Model', key: model, options: models, all: 'All models', allowAll: true },
        { name: 'Version', key: version, options: versions, all: 'All versions', allowAll: true },
      ]} />
  </div>;
}
