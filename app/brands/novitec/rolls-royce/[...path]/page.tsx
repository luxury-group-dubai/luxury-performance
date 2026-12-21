import { ProgrammePage, programmeMetadata, type ProgrammeProps } from '../../programme-page';

export function generateMetadata(props: ProgrammeProps) {
  return programmeMetadata('rolls_royce', props);
}

export default function Page(props: ProgrammeProps) {
  return ProgrammePage('rolls_royce', props);
}
