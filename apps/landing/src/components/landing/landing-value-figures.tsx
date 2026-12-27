import type { ReactNode } from "react";
import { Columns, plastic, type PaperBar } from "@/components/charts/columns";
import { caption } from "@/components/features/compare/blueprint";
import {
  costBars,
  rows as products,
} from "@/components/landing/landing-economics";
import {
  ages,
  coverage,
  coverageBars,
  emailBars,
  emailCoverage,
  freshness,
} from "@/components/landing/landing-proof";
import { cn } from "@/lib/utils";

/**
 * The drawings of the homepage's proof (landing-value.tsx). Each has
 * the plainest shape for what it says, and each a different one.
 *
 *   Found   columns: how much of the whole is there.
 *   Emails  rings: how far round each one gets.
 *   Age     bars: the longer, the older.
 *   Price   (mobile and email) coins with their price on them: the bigger, the dearer.
 *
 * On all of them pipe0 comes first and in lavender, the others are grey, and
 * there is nothing but the number and the name. What a drawing measures is
 * what its card's sentence says; never turn a number into another one (a
 * version that showed how many numbers a dollar buys was read as how many
 * each one finds).
 */

/** Up, a little too far, and settled. */
const settles = "cubic-bezier(.3,1.35,.5,1)";
const STEP = 170;

function Value({ ours, children }: { ours?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "whitespace-nowrap tracking-[-0.04em]",
        ours
          ? "text-[24px] font-medium leading-none text-foreground sm:text-[30px] sm:leading-none"
          : "text-[19px] leading-none text-[var(--mark-text)] sm:text-[23px] sm:leading-none",
      )}
    >
      {children}
    </span>
  );
}

function Name({ ours, children }: { ours?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-[14px] leading-snug",
        ours ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      {ours && (
        <img
          src="/logo-small-light.svg"
          alt=""
          width={50}
          height={50}
          className="-my-1 h-6 w-auto"
        />
      )}
      {ours ? "pipe0" : children}
    </span>
  );
}

export function Found({ on }: { on: boolean }) {
  return <Columns bars={coverageBars} shows={coverage} whole on={on} />;
}

/** The ring's own tones: its edge, its body and its crown. */
const ring = {
  ours: ["#8c7bed", "#a495f5", "#b9adfb"],
  theirs: ["#b2b8ca", "#c5cad9", "#d6dae5"],
};

export function Emails({ on }: { on: boolean }) {
  return (
    <figure>
      <figcaption className={caption}>{emailCoverage}</figcaption>
      <div aria-hidden className="grid max-w-[740px] grid-cols-3 gap-4 sm:gap-12">
        {emailBars.map((bar, i) => {
          const tones = ring[bar.ours ? "ours" : "theirs"];
          const arc = (stroke: string, width: number, r = 82, opacity = 1) => (
            <circle
              cx="100"
              cy="100"
              r={r}
              pathLength={1}
              fill="none"
              stroke={stroke}
              strokeWidth={width}
              strokeOpacity={opacity}
              strokeLinecap="round"
              strokeDasharray="1 1.2"
              transform="rotate(-90 100 100)"
              style={{
                strokeDashoffset: on ? 1 - bar.size : 1,
                transition: on
                  ? `stroke-dashoffset ${600 + bar.size * 700}ms cubic-bezier(.3,.7,.2,1) ${i * STEP}ms`
                  : "none",
              }}
            />
          );
          return (
            <div key={bar.label} className="flex flex-col items-center">
              <div className="relative w-full">
                <svg viewBox="0 0 200 200" className="block w-full">
                  <circle cx="100" cy="100" r="82" fill="none" stroke="#dfe2ec" strokeWidth="29" />
                  <circle cx="100" cy="100.8" r="82" fill="none" stroke="#eceef5" strokeWidth="27" />
                  <g style={{ opacity: on ? 1 : 0 }}>
                    {arc(tones[0], 27)}
                    {arc(tones[1], 22)}
                    {arc(tones[2], 13, 83)}
                    {arc("#fff", 3.5, 88, 0.75)}
                  </g>
                </svg>
                <span
                  className="absolute inset-0 flex items-center justify-center transition-opacity duration-500"
                  style={{
                    opacity: on ? 1 : 0,
                    transitionDelay: on ? `${i * STEP + 200}ms` : "0ms",
                  }}
                >
                  <Value ours={bar.ours}>{bar.value}</Value>
                </span>
              </div>
              <span className="mt-4 flex h-10 items-start text-center sm:h-6 sm:whitespace-nowrap">
                <Name ours={bar.ours}>{bar.label}</Name>
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

const OLDEST = Math.max(...ages.map((age) => age.to));

export function Age({ on }: { on: boolean }) {
  return (
    <figure>
      <figcaption className={caption}>{freshness}</figcaption>
      <div aria-hidden className="space-y-6 sm:space-y-7">
        {ages.map((age, i) => {
          const { face, shade } = plastic[age.ours ? "ours" : "theirs"];
          return (
            <div key={age.label}>
              <Name ours={age.ours}>{age.label}</Name>
              {/* The room at the right is for the longest bar's number. */}
              <div className="mt-2.5 flex items-center gap-3 pr-[104px] sm:gap-4 sm:pr-[128px]">
                <span
                  className="relative h-11 shrink-0 overflow-hidden rounded-l-[5px] rounded-r-[14px] sm:h-14 sm:rounded-r-[16px]"
                  style={{
                    width: on ? `${(age.to / OLDEST) * 100}%` : "0%",
                    transition: on
                      ? `width ${500 + age.to * 60}ms ${settles} ${i * STEP}ms`
                      : "none",
                    background: face,
                    boxShadow: [
                      "inset 0 1.5px 1px rgba(255,255,255,0.95)",
                      `inset -10px 0 16px -8px ${shade}0.45)`,
                      `inset 0 -12px 16px -9px ${shade}0.45)`,
                      `0 3px 7px -2px ${shade}0.28)`,
                    ].join(", "),
                  }}
                >
                  {/* From where the range starts it is frosted, like a
                      column that is one. */}
                  {!age.ours && (
                    <span
                      className="absolute inset-y-0 right-0 bg-white/55"
                      style={{ left: `${(age.from / age.to) * 100}%` }}
                    />
                  )}
                  <span className="absolute left-3 right-[22%] top-[6px] h-[5px] rounded-full bg-gradient-to-r from-white via-white/80 to-white/0 blur-[0.9px]" />
                </span>
                <span
                  className="transition-opacity duration-500"
                  style={{
                    opacity: on ? 1 : 0,
                    transitionDelay: on ? `${i * STEP + 260}ms` : "0ms",
                  }}
                >
                  <Value ours={age.ours}>{age.value}</Value>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

const [mobile, email] = products.map((product) => costBars(product, "volume"));
export const MobilePrice = ({ on }: { on: boolean }) => (
  <Price on={on} {...mobile} />
);
export const EmailPrice = ({ on }: { on: boolean }) => (
  <Price on={on} {...email} />
);

function Price({
  on,
  bars: prices,
  shows: priced,
}: {
  on: boolean;
  bars: PaperBar[];
  shows: string;
}) {
  return (
    <figure>
      <figcaption className={caption}>{priced}</figcaption>
      <div
        aria-hidden
        className="flex max-w-[740px] items-end justify-between gap-3 [--coin:146px] sm:[--coin:290px]"
      >
        {prices.map((price, i) => {
          const { face, shade } = plastic[price.ours ? "ours" : "theirs"];
          return (
            <div key={price.label} className="flex flex-col items-center">
              {/* Its area is its price. */}
              <span
                className="relative flex items-center justify-center rounded-full"
                style={{
                  width: `calc(var(--coin) * ${Math.sqrt(price.upTo ?? price.size)})`,
                  aspectRatio: "1",
                  opacity: on ? 1 : 0,
                  transform: on ? "none" : "translateY(-40px) scale(.8)",
                  transition: on
                    ? `transform 700ms ${settles} ${i * STEP}ms, opacity 240ms ${i * STEP}ms`
                    : "none",
                  background: face,
                  boxShadow: [
                    "inset 0 2px 1.5px rgba(255,255,255,0.95)",
                    "inset 5px 6px 12px -4px rgba(255,255,255,0.8)",
                    `inset -8px -10px 18px -8px ${shade}0.5)`,
                    `0 8px 16px -8px ${shade}0.5)`,
                  ].join(", "),
                }}
              >
                {/* The rim. */}
                <span
                  className="absolute inset-[7%] rounded-full"
                  style={{
                    boxShadow: `inset 0 2px 3px ${shade}0.32), 0 1.5px 1px rgba(255,255,255,0.7)`,
                  }}
                />
                <span
                  className={cn(
                    "relative whitespace-nowrap font-medium tracking-[-0.04em]",
                    price.ours ? "text-white" : "text-[#4d556f]",
                    [
                      "text-[15px] sm:text-[30px]",
                      "text-[20px] sm:text-[36px]",
                      "text-[26px] sm:text-[48px]",
                    ][i],
                  )}
                  style={
                    price.ours
                      ? { textShadow: `0 1px 2px ${shade}0.7)` }
                      : undefined
                  }
                >
                  {price.value}
                </span>
              </span>
              <span className="mt-4 flex h-10 items-start text-center max-sm:[&_img]:hidden sm:h-6 sm:whitespace-nowrap">
                <Name ours={price.ours}>{price.label}</Name>
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
