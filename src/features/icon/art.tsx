import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { iconArt as c } from '@/theme';

import type { IconId } from './catalog';

/*
 * Preset public icons — original artwork drawn for Lock In (LICENSES.md → "Public icons").
 * Each one is drawn in a 100 × 100 box; IconView puts it on a pastel circle.
 */

/** Two dot eyes, rosy cheeks and a small smile, centred on (x, y). */
function Face({ x = 50, y = 56, gap = 12, eye = 3.6 }: { x?: number; y?: number; gap?: number; eye?: number }) {
  return (
    <G>
      <Circle cx={x - gap} cy={y} r={eye} fill={c.ink} />
      <Circle cx={x + gap} cy={y} r={eye} fill={c.ink} />
      <Ellipse cx={x - gap - 7} cy={y + 8} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Ellipse cx={x + gap + 7} cy={y + 8} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Path
        d={`M${x - 5} ${y + 7} Q${x} ${y + 12} ${x + 5} ${y + 7}`}
        stroke={c.ink}
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

export const ICON_ART: Record<IconId, () => ReactElement> = {
  cat: () => (
    <G>
      <Path d="M24 46 L27 16 L48 32 Z" fill={c.orange} />
      <Path d="M76 46 L73 16 L52 32 Z" fill={c.orange} />
      <Path d="M29 38 L30 24 L40 32 Z" fill={c.pinkInner} />
      <Path d="M71 38 L70 24 L60 32 Z" fill={c.pinkInner} />
      <Circle cx={50} cy={56} r={28} fill={c.orange} />
      <Ellipse cx={50} cy={66} rx={13} ry={9} fill={c.orangeLight} />
      <Face />
    </G>
  ),
  bear: () => (
    <G>
      <Circle cx={28} cy={32} r={11} fill={c.brown} />
      <Circle cx={72} cy={32} r={11} fill={c.brown} />
      <Circle cx={28} cy={32} r={5} fill={c.brownLight} />
      <Circle cx={72} cy={32} r={5} fill={c.brownLight} />
      <Circle cx={50} cy={56} r={28} fill={c.brown} />
      <Ellipse cx={50} cy={66} rx={13} ry={10} fill={c.brownLight} />
      <Ellipse cx={50} cy={61} rx={4.5} ry={3.2} fill={c.ink} />
      <Face y={52} gap={13} />
    </G>
  ),
  bunny: () => (
    <G>
      <Ellipse cx={38} cy={26} rx={8} ry={20} fill={c.white} />
      <Ellipse cx={62} cy={26} rx={8} ry={20} fill={c.white} />
      <Ellipse cx={38} cy={27} rx={3.5} ry={13} fill={c.pinkInner} />
      <Ellipse cx={62} cy={27} rx={3.5} ry={13} fill={c.pinkInner} />
      <Circle cx={50} cy={60} r={26} fill={c.white} />
      <Ellipse cx={50} cy={64} rx={3.5} ry={2.5} fill={c.blush} />
      <Face y={58} gap={11} />
    </G>
  ),
  frog: () => (
    <G>
      <Circle cx={32} cy={38} r={12} fill={c.green} />
      <Circle cx={68} cy={38} r={12} fill={c.green} />
      <Ellipse cx={50} cy={62} rx={33} ry={24} fill={c.green} />
      <Circle cx={32} cy={38} r={7.5} fill={c.white} />
      <Circle cx={68} cy={38} r={7.5} fill={c.white} />
      <Circle cx={32} cy={39} r={3.8} fill={c.ink} />
      <Circle cx={68} cy={39} r={3.8} fill={c.ink} />
      <Ellipse cx={26} cy={66} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Ellipse cx={74} cy={66} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Path d="M38 66 Q50 76 62 66" stroke={c.greenDark} strokeWidth={3} strokeLinecap="round" fill="none" />
    </G>
  ),
  panda: () => (
    <G>
      <Circle cx={28} cy={32} r={11} fill={c.ink} />
      <Circle cx={72} cy={32} r={11} fill={c.ink} />
      <Circle cx={50} cy={56} r={28} fill={c.white} />
      <Ellipse cx={38} cy={53} rx={8} ry={10} fill={c.ink} />
      <Ellipse cx={62} cy={53} rx={8} ry={10} fill={c.ink} />
      <Circle cx={39} cy={52} r={3} fill={c.white} />
      <Circle cx={61} cy={52} r={3} fill={c.white} />
      <Ellipse cx={50} cy={64} rx={4} ry={3} fill={c.ink} />
      <Ellipse cx={30} cy={66} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Ellipse cx={70} cy={66} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Path d="M46 70 Q50 73 54 70" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </G>
  ),
  chick: () => (
    <G>
      <Path d="M48 26 Q44 14 52 16 Q50 20 56 18 Q54 24 52 27 Z" fill={c.yellow} />
      <Circle cx={50} cy={57} r={30} fill={c.yellow} />
      <Path d="M44 60 L56 60 L50 68 Z" fill={c.beak} />
      <Face y={52} gap={13} />
    </G>
  ),
  penguin: () => (
    <G>
      <Ellipse cx={50} cy={56} rx={30} ry={32} fill={c.navy} />
      <Path d="M50 40 Q30 34 28 58 Q30 80 50 80 Q70 80 72 58 Q70 34 50 40 Z" fill={c.white} />
      <Path d="M44 60 L56 60 L50 67 Z" fill={c.beak} />
      <Face y={53} gap={11} />
    </G>
  ),
  fox: () => (
    <G>
      <Path d="M22 50 L26 16 L46 34 Z" fill={c.orange} />
      <Path d="M78 50 L74 16 L54 34 Z" fill={c.orange} />
      <Path d="M27 36 L29 24 L37 31 Z" fill={c.ink} />
      <Path d="M73 36 L71 24 L63 31 Z" fill={c.ink} />
      <Path d="M22 48 Q24 30 50 30 Q76 30 78 48 Q78 70 50 84 Q22 70 22 48 Z" fill={c.orange} />
      <Path d="M24 54 Q38 56 50 70 Q62 56 76 54 Q74 72 50 84 Q26 72 24 54 Z" fill={c.white} />
      <Ellipse cx={50} cy={70} rx={4} ry={3} fill={c.ink} />
      <Face y={52} gap={13} />
    </G>
  ),
  book: () => (
    <G>
      <Rect x={26} y={20} width={48} height={62} rx={7} fill={c.purple} />
      <Rect x={26} y={20} width={10} height={62} rx={5} fill={c.purpleDark} />
      <Rect x={68} y={25} width={6} height={52} rx={2} fill={c.cream} />
      <Face x={54} y={48} gap={9} eye={3.2} />
    </G>
  ),
  coffee: () => (
    <G>
      <Path
        d="M40 16 Q36 22 40 28 M52 14 Q48 21 52 28"
        stroke={c.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M70 44 Q84 44 82 56 Q80 66 68 64" stroke={c.white} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M24 36 L72 36 L68 76 Q67 82 60 82 L36 82 Q29 82 28 76 Z" fill={c.white} />
      <Ellipse cx={48} cy={37} rx={24} ry={5} fill={c.coffee} />
      <Face x={48} y={56} gap={10} eye={3.2} />
    </G>
  ),
  plant: () => (
    <G>
      <Path d="M50 50 Q30 46 26 26 Q46 26 50 50 Z" fill={c.green} />
      <Path d="M50 50 Q70 46 74 26 Q54 26 50 50 Z" fill={c.greenDark} />
      <Path d="M48 52 L52 52 L52 40 L48 40 Z" fill={c.greenDark} />
      <Path d="M28 50 L72 50 L66 84 L34 84 Z" fill={c.terracotta} />
      <Rect x={25} y={48} width={50} height={8} rx={3} fill={c.terracotta} />
      <Face y={66} gap={10} eye={3.2} />
    </G>
  ),
  star: () => (
    <G>
      <Path
        d="M50 14 L60 38 L86 40 L66 57 L72 83 L50 69 L28 83 L34 57 L14 40 L40 38 Z"
        fill={c.yellow}
        stroke={c.yellow}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <Face y={52} gap={9} eye={3.2} />
    </G>
  ),
  moon: () => (
    <G>
      <Path d="M62 16 A34 34 0 1 0 84 70 A28 28 0 1 1 62 16 Z" fill={c.moon} />
      <Circle cx={74} cy={24} r={2.5} fill={c.white} />
      <Circle cx={82} cy={36} r={1.8} fill={c.white} />
      <Path d="M30 52 Q34 56 38 52" stroke={c.ink} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Path d="M44 54 Q48 58 52 54" stroke={c.ink} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Ellipse cx={30} cy={62} rx={5} ry={3} fill={c.blush} opacity={0.8} />
      <Path d="M37 64 Q41 68 45 64" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </G>
  ),
  cloud: () => (
    <G>
      <Circle cx={36} cy={56} r={16} fill={c.cloud} />
      <Circle cx={54} cy={46} r={20} fill={c.cloud} />
      <Circle cx={68} cy={58} r={14} fill={c.cloud} />
      <Rect x={22} y={56} width={58} height={18} rx={9} fill={c.cloud} />
      <Face y={58} gap={9} eye={3.2} />
    </G>
  ),
  strawberry: () => (
    <G>
      <Path d="M50 30 Q78 26 78 48 Q76 72 50 86 Q24 72 22 48 Q22 26 50 30 Z" fill={c.red} />
      <Path d="M32 28 Q42 34 50 26 Q58 34 68 28 Q64 20 50 22 Q36 20 32 28 Z" fill={c.green} />
      <Rect x={48} y={14} width={4} height={10} rx={2} fill={c.greenDark} />
      <Ellipse cx={34} cy={46} rx={1.6} ry={2.4} fill={c.seed} />
      <Ellipse cx={66} cy={46} rx={1.6} ry={2.4} fill={c.seed} />
      <Ellipse cx={40} cy={72} rx={1.6} ry={2.4} fill={c.seed} />
      <Ellipse cx={60} cy={72} rx={1.6} ry={2.4} fill={c.seed} />
      <Ellipse cx={50} cy={78} rx={1.6} ry={2.4} fill={c.seed} />
      <Face y={52} gap={10} eye={3.2} />
    </G>
  ),
  mushroom: () => (
    <G>
      <Path d="M16 52 Q16 18 50 18 Q84 18 84 52 Z" fill={c.red} />
      <Circle cx={34} cy={34} r={5} fill={c.white} />
      <Circle cx={56} cy={28} r={4} fill={c.white} />
      <Circle cx={70} cy={42} r={4.5} fill={c.white} />
      <Rect x={32} y={50} width={36} height={34} rx={12} fill={c.cream} />
      <Face y={64} gap={8} eye={3} />
    </G>
  ),
};
