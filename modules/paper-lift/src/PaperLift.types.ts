export type Rect = { x: number; y: number; width: number; height: number };

export type LiftResult = {
  /** file:// URI of the pencil lines on a transparent background. */
  linesPng: string;
  /** file:// URI of the region label map (each region a unique RGB colour). */
  regionsPng: string;
  regionCount: number;
  /** Drawing bounds in the lifted image's pixel space. */
  bbox: Rect;
  /** Pixel size of the lifted images. */
  width: number;
  height: number;
  /** 0..1; below 0.6 the app asks for another photo. */
  confidence: number;
};
