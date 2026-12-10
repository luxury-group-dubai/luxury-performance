/** Darken white lettering while retaining the logo's original accent colors. */
export function LogoOnPaperFilter({ id }: { id: string }) {
  return <svg width="0" height="0" aria-hidden="true" className="sr-only">
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.063 3.576 0.361 0 -4" />
      <feComposite in2="SourceAlpha" operator="in" />
      <feComposite in2="SourceGraphic" operator="over" />
    </filter>
  </svg>;
}
