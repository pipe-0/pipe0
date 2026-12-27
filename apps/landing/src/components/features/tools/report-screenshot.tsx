import { useEffect, useRef, useState } from "react";
import { type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { controlLabel, track } from "@/components/features/tools/editor";
import { ScreenshotEditor } from "@/components/features/tools/screenshot-editor";
import { droppedFiles, readUpload } from "@/lib/performance-report/files";
import { filmOf, layOut, loadAssets, type Paint } from "@/lib/performance-report/render";
import { sources } from "@/lib/performance-report/sources";
import { during, periodsOf } from "@/lib/performance-report/trends";
import type { Source } from "@/lib/performance-report/types";
import { backgrounds } from "@/lib/screenshot/backgrounds";
import { recordVideo } from "@/lib/screenshot/video";
import { cn } from "@/lib/utils";

const optionLabel = cn(
  type.small,
  "flex cursor-pointer items-center gap-2.5 text-foreground",
);

/**
 * Upload a performance export, get an image of it, or a video of its chart
 * drawing itself. The file is read in the browser and never sent anywhere.
 * The page opens on an example, so there is always a finished image on
 * screen; an upload swaps the visitor's own numbers in. A report draws
 * itself once when it arrives, which is also what the video shows.
 */
export function ReportScreenshot({ source: id }: { source: Source }) {
  const source = sources[id];
  const [report, setReport] = useState(source.example);
  const [subject, setSubject] = useState(source.example.subject);
  const [shown, setShown] = useState(source.shown);
  const [chosen, setChosen] = useState("whole");
  /** Whether the image says how the numbers have changed. */
  const [changed, setChanged] = useState(true);
  const [background, setBackground] = useState(backgrounds[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  /** Paints the report as the controls have it now. */
  const paint = useRef<Paint>(undefined);
  /** The chart's drawing itself on the stage, while it does. */
  const playing = useRef(0);
  /** Set when a report arrives, so that it draws itself once. */
  const arrived = useRef(true);

  const periods = periodsOf(report);
  const period = periods.find((p) => p.id === chosen) ?? periods[0];
  const drawing = { ...during(report, period), subject: subject.trim() };

  /** Stops the chart where it is and shows the finished image. */
  function settle() {
    cancelAnimationFrame(playing.current);
    if (canvas.current) paint.current?.(canvas.current);
  }

  /** Plays the film on the stage from its start, then rests on the finished
   *  image. */
  function play() {
    const stage = canvas.current;
    if (!stage || !paint.current) return;
    cancelAnimationFrame(playing.current);
    const film = filmOf(drawing);
    const start = performance.now();
    const step = (now: number) => {
      const second = Math.max(0, now - start) / 1000;
      if (second >= film.total) return settle();
      paint.current?.(stage, second);
      playing.current = requestAnimationFrame(step);
    };
    step(start);
  }

  useEffect(() => {
    let live = true;
    void loadAssets(source).then((assets) => {
      if (!live || !canvas.current) return;
      paint.current = layOut(drawing, shown, period, changed, background, assets, source);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!arrived.current || still) return settle();
      arrived.current = false;
      play();
    });
    return () => {
      live = false;
      cancelAnimationFrame(playing.current);
    };
  }, [report, subject, shown, chosen, changed, background, source]);

  async function load(handed: Promise<{ files: File[]; container?: string }>) {
    setError(undefined);
    setLoading(true);
    try {
      const { files, container } = await handed;
      const next = source.read(await readUpload(files, container));
      if (!next) {
        setError(source.upload.missing);
        return;
      }
      arrived.current = true;
      setReport(next);
      setChosen("whole");
      // A lone CSV does not say whose it is: keep what was typed, and take
      // the example's name away.
      setSubject((typed) => next.subject || (typed === source.example.subject ? "" : typed));
      track("report_screenshot_loaded", { source: id });
    } catch {
      setError("That file could not be read.");
    } finally {
      setLoading(false);
    }
  }

  /** At least one line stays; the lines keep the order of the tiles. */
  function toggle(metric: string) {
    setShown((now) => {
      const next = now.includes(metric)
        ? now.filter((m) => m !== metric)
        : report.metrics.map((m) => m.id).filter((m) => m === metric || now.includes(m));
      return next.length ? next : now;
    });
  }

  /**
   * The video: the film at one and a half times its size on screen, 1512 by
   * 1050, which is inside what X takes. The stage shows it as it is made.
   */
  async function video(progress: (share: number) => void) {
    const frames = layOut(
      drawing,
      shown,
      period,
      changed,
      background,
      await loadAssets(source),
      source,
      1.5,
    );
    const stage = canvas.current;
    cancelAnimationFrame(playing.current);
    try {
      return await recordVideo({
        seconds: filmOf(drawing).total,
        draw: frames,
        onFrame: (frame, share) => {
          const ctx = stage?.getContext("2d");
          if (stage && ctx) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(frame, 0, 0, stage.width, stage.height);
          }
          progress(share);
        },
      });
    } finally {
      settle();
    }
  }

  const name = [subject.trim(), id, report.dates.at(-1)]
    .filter(Boolean)
    .join("-")
    .replace(/[^\w.-]+/g, "-");

  return (
    <ScreenshotEditor
      canvas={canvas}
      // The image's size.
      width={2016}
      height={1400}
      alt={`Image of the ${source.name} report${subject.trim() ? ` for ${subject.trim()}` : ""}`}
      busy={loading}
      background={background}
      onBackground={setBackground}
      fileName={name}
      onExport={(how) =>
        track(`report_screenshot_${how}`, {
          source: id,
          background: background.id,
          metrics: shown,
        })
      }
      onError={setError}
      onFiles={(data) => void load(droppedFiles(data))}
      onSettle={settle}
      onPlay={play}
      onVideo={video}
      input={
        <>
          <span id="report-file-label" className={controlLabel}>
            {source.upload.label}
          </span>
          <p id="report-file-help" className={cn(type.small, "pb-1 text-muted-foreground")}>
            {source.upload.help}
          </p>
          <input
            ref={picker}
            type="file"
            accept=".zip,.csv"
            multiple
            hidden
            aria-labelledby="report-file-label"
            aria-describedby="report-file-help"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              // So the same file can be chosen again.
              event.target.value = "";
              if (files.length) void load(Promise.resolve({ files }));
            }}
          />
          <Button
            type="button"
            variant="cta"
            size="lg"
            disabled={loading}
            onClick={() => picker.current?.click()}
          >
            {loading ? "Reading" : "Upload export"}
          </Button>
          {error && (
            <p role="alert" className={cn(type.small, "text-destructive")}>
              {error}
            </p>
          )}
        </>
      }
      options={
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor="report-subject" className={controlLabel}>
              {source.subject.label}
            </label>
            <Input
              id="report-subject"
              placeholder={source.subject.placeholder}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="h-10 bg-background text-[16px] md:text-[16px]"
            />
          </div>
          <div className="flex flex-col gap-3">
            <span id="report-metrics-label" className={controlLabel}>
              Lines on the chart
            </span>
            <div
              role="group"
              aria-labelledby="report-metrics-label"
              className="grid grid-cols-2 gap-x-4 gap-y-2.5"
            >
              {report.metrics.map((metric) => (
                <label
                  key={metric.id}
                  className={optionLabel}
                >
                  <input
                    type="checkbox"
                    checked={shown.includes(metric.id)}
                    onChange={() => toggle(metric.id)}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {metric.name}
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <span id="report-period-label" className={controlLabel}>
              Period
            </span>
            <div
              role="radiogroup"
              aria-labelledby="report-period-label"
              className="grid grid-cols-2 gap-x-4 gap-y-2.5"
            >
              {periods.map((option) => (
                <label key={option.id} className={optionLabel}>
                  <input
                    type="radio"
                    name="report-period"
                    checked={period.id === option.id}
                    onChange={() => setChosen(option.id)}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            <label className={optionLabel}>
              <input
                type="checkbox"
                checked={changed}
                onChange={(event) => setChanged(event.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Show the change
            </label>
          </div>
        </>
      }
    />
  );
}
