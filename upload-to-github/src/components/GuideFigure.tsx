import { BlockGuide } from './BlockGuide';
export type { GuideState } from './BlockGuide';
import type { GuideId } from '../museum/state';
import type { GuideState } from './BlockGuide';

/** The guide as a full-body three-dimensional figure. See BlockGuide for the build. */
export function GuideFigure(props: {
  guide: GuideId;
  state?: GuideState;
  facing?: 1 | -1;
  calm?: boolean;
  className?: string;
  shadow?: boolean;
  height?: number;
  phaseRef?: unknown;
}) {
  const { phaseRef: _unused, ...rest } = props;
  void _unused;
  return <BlockGuide {...rest} />;
}
