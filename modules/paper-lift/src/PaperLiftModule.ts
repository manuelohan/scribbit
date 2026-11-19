import { requireOptionalNativeModule } from 'expo';

import type { LiftOptions, LiftResult } from './PaperLift.types';

type PaperLiftNative = {
  liftDrawing(photoUri: string, viewBox: number[], options?: LiftOptions): Promise<LiftResult>;
  presentStoreProduct(appId: string): Promise<boolean>;
};

/** Null in Jest and on platforms without the native module. */
export default requireOptionalNativeModule<PaperLiftNative>('PaperLift');
