import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';

export type MascotPose = 'idle' | 'wave' | 'point' | 'think' | 'jump';

/** Placeholder until M6 builds the animated rig. */
export function Mascot({ size = 200 }: { pose?: MascotPose; size?: number; frozen?: boolean }) {
  const { t } = useTranslation();
  return (
    <Image
      accessibilityLabel={t('a11y.mascot')}
      source={require('../../../assets/brand/mascot-placeholder.png')}
      style={{ width: size * 0.73, height: size }}
      contentFit="contain"
    />
  );
}
