/**
 * Makes an MP4 out of a canvas that is drawn frame by frame. The browser's
 * own encoder (WebCodecs) turns the frames into H.264, the one kind of video
 * X and LinkedIn both take, and mediabunny writes the file. It is loaded
 * only when a video is asked for. Nothing is uploaded.
 */

/** The browser has no H.264 encoder for the page to use. */
export class VideoUnsupported extends Error {}

export async function recordVideo({
  seconds,
  fps = 60,
  draw,
  onFrame,
}: {
  seconds: number;
  fps?: number;
  /** Draws the frame at `second` into the canvas. The first frame sets the
   *  video's size; H.264 needs both sides to be even numbers. */
  draw: (canvas: HTMLCanvasElement, second: number) => void;
  /** After each frame: the frame, and how much of the video is made. */
  onFrame?: (canvas: HTMLCanvasElement, share: number) => void;
}) {
  if (typeof VideoEncoder === "undefined") throw new VideoUnsupported();
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, QUALITY_HIGH, canEncodeVideo } =
    await import("mediabunny");

  const canvas = document.createElement("canvas");
  draw(canvas, 0);
  const { width, height } = canvas;
  if (!(await canEncodeVideo("avc", { width, height, quality: QUALITY_HIGH }))) {
    throw new VideoUnsupported();
  }

  const target = new BufferTarget();
  // The index goes at the front of the file, so it plays before it has
  // loaded whole.
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, { codec: "avc", quality: QUALITY_HIGH });
  output.addVideoTrack(source, { frameRate: fps });
  await output.start();

  const frames = Math.round(seconds * fps);
  for (let frame = 0; frame < frames; frame++) {
    if (frame > 0) draw(canvas, frame / fps);
    await source.add(frame / fps, 1 / fps);
    onFrame?.(canvas, (frame + 1) / frames);
  }
  await output.finalize();
  return new Blob([target.buffer!], { type: "video/mp4" });
}
