import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { readTable, textOf } from "@/components/blog/table-cells";
import {
  GREY,
  INK,
  LINE,
  span,
  ease,
  usePlayOnce,
} from "@/components/features/compare/blueprint";
import { land, place } from "@/components/features/review/treg-figures";
import { radius, type } from "@/components/grid";
import { Mark } from "@/components/tool-mark";
import { cn } from "@/lib/utils";

/**
 * Where the companies behind some tools sit: the reviews' world map in
 * dots (review/treg-figures.tsx) with each tool's mark pinned where it is
 * based, and under it a row per tool with what we know about the company.
 * Pointing at a row or a mark picks that tool out on both.
 *
 * Written around a markdown table, so the post holds every fact as text
 * (/blog/<slug>.md keeps the table): the first column names the tool, the
 * others say what the reader should know. Where each tool sits on the map
 * is `at`, by the tool's name: `at={{ pipe0: [52.53, 13.34] }}`, latitude
 * then longitude.
 */

/* The map's land, in the paper's cells: from the dots' own extent, with
   room above for the marks and the far south left out. */
const tops = [...land.matchAll(/M([\d.]+) ([\d.]+)/g)].map((m) => [
  Number(m[1]),
  Number(m[2]),
]);
const VIEW = {
  x: Math.min(...tops.map(([x]) => x)) - 0.2,
  y: Math.min(...tops.map(([, y]) => y)) - 0.4,
  w: 24.4,
  h: 7.6,
};
const DOT = 0.25;

/** Where a tool sits on the map, as a share of the map's box. */
const onMap = (lat: number, lon: number) => {
  const [x, y] = place(lat, lon);
  return { left: (x - VIEW.x) / VIEW.w, top: (y - VIEW.y) / VIEW.h };
};

/** When the nth of `n` marks arrives in the run. */
const arrives = (nth: number, n: number) => 0.08 + (nth * 0.7) / Math.max(1, n);

function Pin({
  tool,
  lat,
  lon,
  nth,
  of,
  progress,
  picked,
  dimmed,
  onPick,
}: {
  tool: string;
  lat: number;
  lon: number;
  nth: number;
  of: number;
  progress: MotionValue<number>;
  picked: boolean;
  dimmed: boolean;
  onPick: (tool: string | null) => void;
}) {
  const at = arrives(nth, of);
  const shown = useTransform(progress, (p) => ease(span(p, at, at + 0.12)));
  const drop = useTransform(shown, (t) => (1 - t) * -10);
  const ring = useTransform(progress, (p) => {
    const t = span(p, at + 0.04, at + 0.3);
    return t === 0 || t === 1 ? 0 : 1 - t;
  });
  const ringSize = useTransform(progress, (p) => 1 + 1.6 * span(p, at + 0.04, at + 0.3));
  const { left, top } = onMap(lat, lon);
  const ours = tool === "pipe0";
  return (
    <motion.button
      type="button"
      aria-label={tool}
      onMouseEnter={() => onPick(tool)}
      onMouseLeave={() => onPick(null)}
      onFocus={() => onPick(tool)}
      onBlur={() => onPick(null)}
      onClick={() => onPick(tool)}
      className="absolute -translate-x-1/2 -translate-y-1/2 p-2 outline-none"
      style={{
        left: `${left * 100}%`,
        top: `${top * 100}%`,
        opacity: shown,
        y: drop,
        zIndex: picked ? 2 : 1,
      }}
    >
      <motion.span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-2 rounded-full border",
          ours ? "border-[var(--primary)]" : "border-[#1c2333]",
        )}
        style={{ opacity: ring, scale: ringSize }}
      />
      <span
        className={cn(
          "relative grid size-9 place-items-center bg-white shadow-[0_1px_2px_rgba(28,35,51,0.08),0_6px_16px_-6px_rgba(28,35,51,0.25)] transition-[opacity,transform] duration-300",
          radius.control,
          "border",
          ours ? "border-[var(--primary)]" : "border-[var(--rule-strong)]",
          picked && "scale-[1.18]",
          dimmed && "opacity-35",
        )}
      >
        <Mark tool={tool} size={22} />
      </span>
    </motion.button>
  );
}

export function Where({
  at,
  children,
}: {
  /** Where each tool is based, by its name: latitude, longitude. */
  at: Record<string, [number, number]>;
  children: ReactNode;
}) {
  const { head, rows } = readTable(children);
  const tools = rows.map(([tool]) => textOf(tool));
  const ref = useRef<HTMLElement>(null);
  const progress = usePlayOnce(ref, 3);
  const [picked, pick] = useState<string | null>(null);
  const id = useId();
  const cols = head.length - 1;

  return (
    <figure
      ref={ref}
      className={cn(
        "not-prose my-12 overflow-hidden border border-[var(--rule)] bg-white",
        radius.card,
      )}
    >
      <div
        className="relative border-b border-[var(--rule)]"
        style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}
      >
        <svg
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          <defs>
            <pattern
              id={id}
              x={0}
              y={0}
              width={DOT}
              height={DOT}
              patternUnits="userSpaceOnUse"
            >
              <circle cx={DOT / 2} cy={DOT / 2} r={0.07} fill={GREY} />
            </pattern>
          </defs>
          <path d={land} fill={`url(#${id})`} />
          {tools.map((tool) => {
            const where = at[tool];
            if (!where) return null;
            const [x, y] = place(where[0], where[1]);
            return (
              <circle
                key={tool}
                cx={x}
                cy={y}
                r={0.07}
                fill={tool === "pipe0" ? "var(--primary)" : INK}
                stroke="#fff"
                strokeWidth={LINE / 2}
              />
            );
          })}
        </svg>
        {tools.map((tool, nth) => {
          const where = at[tool];
          if (!where)
            throw new Error(`<Where> has no place for ${tool} in \`at\`.`);
          return (
            <Pin
              key={tool}
              tool={tool}
              lat={where[0]}
              lon={where[1]}
              nth={nth}
              of={tools.length}
              progress={progress}
              picked={picked === tool}
              dimmed={picked !== null && picked !== tool}
              onPick={pick}
            />
          );
        })}
      </div>
      <table className="w-full border-collapse text-left">
        <thead className="hidden md:table-header-group">
          <tr
            className="grid gap-x-6 px-7 pt-5"
            style={{ gridTemplateColumns: `10rem repeat(${cols}, minmax(0, 1fr))` }}
          >
            {head.map((name, i) => (
              <th key={i} scope="col" className={cn("font-normal", type.small)}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([tool, ...cells], i) => {
            const name = tools[i];
            return (
              <tr
                key={name}
                tabIndex={0}
                onMouseEnter={() => pick(name)}
                onMouseLeave={() => pick(null)}
                onFocus={() => pick(name)}
                onBlur={() => pick(null)}
                className={cn(
                  "block border-t border-[var(--rule)] px-7 py-5 outline-none transition-colors first:border-t-0 md:grid md:gap-x-6 md:py-5 md:first:border-t",
                  picked === name && "bg-[var(--well)]",
                )}
                style={{
                  gridTemplateColumns: `10rem repeat(${cols}, minmax(0, 1fr))`,
                }}
              >
                <th scope="row" className="block font-normal">
                  <span className="inline-flex items-center gap-2.5 text-[16px] font-medium text-foreground">
                    <Mark tool={name} size={18} />
                    {tool}
                  </span>
                </th>
                {cells.map((cell, c) => (
                  <td
                    key={c}
                    className={cn(
                      "mt-1.5 block md:mt-0",
                      type.small,
                      "text-foreground/80 [&_a]:underline [&_a]:decoration-[var(--rule-strong)] [&_a]:underline-offset-4 [&_a]:transition-colors hover:[&_a]:decoration-foreground",
                    )}
                  >
                    <span className="mr-1.5 text-muted-foreground md:hidden">
                      {head[c + 1]}:
                    </span>
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </figure>
  );
}
