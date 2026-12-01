import { File, Paths } from 'expo-file-system';

import PaperLift, { type LiftResult } from '../../../modules/paper-lift';

export const MIN_CONFIDENCE = 0.6;

export async function liftPhoto(uri: string, flat = false): Promise<LiftResult | null> {
  if (!PaperLift) return null;
  try {
    return await PaperLift.liftDrawing(uri, [0, 0, 1000, 1000], { flat });
  } catch {
    return null;
  }
}

/**
 * Dev-only stand-in for the camera on the simulator: tools/sim.sh can drop a fixture photo
 * at Documents/qa-photo.jpg and the shutter uses it instead of the (black) simulator camera.
 */
export function qaPhoto(): string | null {
  if (!__DEV__) return null;
  try {
    const f = new File(Paths.document, 'qa-photo.jpg');
    return f.exists ? f.uri : null;
  } catch {
    return null;
  }
}

/** Dev-only: Documents/qa-colour pre-colours the drawing so store screenshots are reproducible. */
export function qaColour(): boolean {
  if (!__DEV__) return false;
  try {
    return new File(Paths.document, 'qa-colour').exists;
  } catch {
    return false;
  }
}

/** Dev-only: Documents/qa-traced makes any on-screen stroke count as tracing the step (QA of the finish card). */
export function qaTraced(): boolean {
  if (!__DEV__) return false;
  try {
    return new File(Paths.document, 'qa-traced').exists;
  } catch {
    return false;
  }
}
