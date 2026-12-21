import { ProgrammePage, programmeMetadata, type ProgrammeProps } from '../../programme-page';

export function generateMetadata(props: ProgrammeProps) {
  return programmeMetadata('mclaren', props);
}

export default function Page(props: ProgrammeProps) {
  return ProgrammePage('mclaren', props);
}
