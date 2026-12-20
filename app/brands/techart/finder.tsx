'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FinderFields, useFinderVisibility } from '@/app/preview/finder/vehicle-form';
import s from '@/app/preview/finder/finder.module.css';

type Choice = { key: string; name: string };
export type PorscheOption = Choice & { generations: (Choice & { versions: Choice[] })[] };

type Props = { models: PorscheOption[]; current?: string };

export function TechartFinder({ models, current }: Props) {
  const params = useSearchParams();
  const single = (key: string) => params.getAll(key).length === 1 ? params.get(key) ?? '' : '';
  const model = current ?? single('vehicle');
  const selected = models.find(item => item.key === model);
  const generation = selected?.generations.find(item => item.key === single(current ? 'generation' : 'series'));
  const version = generation?.versions.find(item => item.key === single('version').split(':').at(-1));
  return <PorscheFields key={[model, generation?.key, version?.key].join('/')} models={models}
    current={selected?.key} initialGeneration={generation?.key} initialVersion={version?.key} />;
}

function PorscheFields({ models, current, initialGeneration, initialVersion }: Props & {
  initialGeneration?: string; initialVersion?: string;
}) {
  const finder = useFinderVisibility();
  const [model, setModel] = useState(current ?? '');
  const [generation, setGeneration] = useState(initialGeneration ?? '');
  const [version, setVersion] = useState(initialVersion ?? '');
  const generations = models.find(option => option.key === model)?.generations ?? [];
  const versions = generations.find(option => option.key === generation)?.versions ?? [];
  const query = new URLSearchParams();
  if (generation) query.set('generation', generation);
  if (version) query.set('version', version);
  const href = model ? '/brands/techart/' + model + (query.size ? '?' + query : '') + '#parts' : undefined;

  function choose(index: number, key: string) {
    if (index === 0) {
      setModel(key);
      setGeneration('');
      setVersion('');
      return 1;
    }
    if (index === 1) {
      setGeneration(key);
      setVersion('');
      return generations.find(item => item.key === key)?.versions.length ? 2 : -1;
    }
    setVersion(key);
    return -1;
  }

  return <div ref={finder} className={s.finder} data-catalogue="">
    <div className={s.catalogueIntro}>
      <h2 className={s.catalogueTitle}>Find your Porsche</h2>
      <p>See compatible parts.</p>
    </div>
    <FinderFields href={href} prefetch={false} select={choose} fields={[
      { name: 'Model', key: model, options: models, all: 'All models', allowAll: false },
      { name: 'Generation', key: generation, options: generations, all: 'All generations', allowAll: true },
      { name: 'Version', key: version, options: versions, all: 'All versions', allowAll: true },
    ]} />
  </div>;
}

