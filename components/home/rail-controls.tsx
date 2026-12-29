import { useEffect, useState, type RefObject } from 'react';
import { ChevronLeft, ChevronRight } from '@/components/icons';
import s from './home-rail.module.css';

type Props = {
  row: RefObject<HTMLDivElement | null>;
  id: string;
  label: 'brands' | 'products' | 'featured products' | 'category cards' | 'Instagram reels' | 'exhaust clips' | 'collectibles';
};

export function useRailEdges(row: Props['row']) {
  const [edges, setEdges] = useState({ first: true, last: false });

  useEffect(() => {
    const track = row.current;
    if (!track) return;
    function sync() {
      if (!track) return;
      const first = track.scrollLeft <= 1;
      const last = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      setEdges(old => old.first === first && old.last === last ? old : { first, last });
    }
    sync();
    const resize = new ResizeObserver(sync);
    resize.observe(track);
    track.addEventListener('scroll', sync, { passive: true });
    return () => {
      track.removeEventListener('scroll', sync);
      resize.disconnect();
    };
  }, [row]);

  return edges;
}

export function RailControls({ row, id, label }: Props) {
  const edges = useRailEdges(row);

  function move(direction: number) {
    const track = row.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    const index = direction > 0 ? Math.floor((track.scrollLeft + 1) / step) + 1 : Math.ceil((track.scrollLeft - 1) / step) - 1;
    track.scrollTo({ left: step * index, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  if (edges.first && edges.last) return null;
  return <div className={s.controls}>
    <button type="button" aria-label={'Previous ' + label} aria-controls={id} disabled={edges.first} onClick={() => move(-1)}>
      <ChevronLeft size={20} strokeWidth={2.5} aria-hidden />
    </button>
    <button type="button" aria-label={'Next ' + label} aria-controls={id} disabled={edges.last} onClick={() => move(1)}>
      <ChevronRight size={20} strokeWidth={2.5} aria-hidden />
    </button>
  </div>;
}
