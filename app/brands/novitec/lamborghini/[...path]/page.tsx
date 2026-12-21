import { ProgrammePage, programmeMetadata, type ProgrammeProps } from '../../programme-page';

export function generateMetadata(props: ProgrammeProps) {
  return programmeMetadata('lamborghini', props);
}

export default function Page(props: ProgrammeProps) {
  return ProgrammePage('lamborghini', props);
}
