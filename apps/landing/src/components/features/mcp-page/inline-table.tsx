import { card } from "@/components/grid";
import { colours, tag, type Colour } from "@/components/landing/landing-well";
import { Portrait } from "@/components/landing/portrait";
import { cn } from "@/lib/utils";

/**
 * pipe0's table as it stands in a conversation, at a larger size and with
 * fewer parts than the real one (closed/apps/mcp-ui): the people, and
 * nothing around them to read.
 *
 * People are the film's generated portraits, and the company marks are the
 * plastic's colours, so no real person or company is shown.
 */

const people: {
  name: string;
  title: string;
  company: string;
  mark: Colour;
  email?: string;
  why: [string, Colour];
  face: number;
}[] = [
  { name: "Lucia Ferraro", title: "Head of Growth", company: "Fernhill", mark: "indigo", email: "lucia@fernhill.com", why: ["Raised Series B", "indigo"], face: 0 },
  { name: "Noah Becker", title: "VP Growth", company: "Oakridge", mark: "coral", email: "noah@oakridge.so", why: ["New CRO", "coral"], face: 1 },
  { name: "Amara Okafor", title: "VP Marketing", company: "Vireo", mark: "yellow", email: "amara@vireo.app", why: ["EU launch", "yellow"], face: 2 },
  { name: "Maya Lindqvist", title: "Head of Growth", company: "Helio Labs", mark: "indigo", email: "maya@heliolabs.com", why: ["Hiring SDRs", "yellow"], face: 4 },
  { name: "Ines Duarte", title: "Growth Lead", company: "Northpass", mark: "coral", email: "ines@northpass.io", why: ["New pricing", "indigo"], face: 6 },
];

const cols =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)_minmax(0,1.2fr)] xl:grid-cols-[minmax(0,206fr)_minmax(0,154fr)_minmax(0,200fr)_minmax(0,169fr)]";
const cell = "flex min-w-0 items-center px-4 sm:px-5";
const wall = "border-l border-[var(--rule)]";

export function InlineTable({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden", card, className)} aria-hidden>
        <div
          className={cn(
            cols,
            "h-12 border-b border-[var(--rule)] bg-[var(--well)] text-[14px] text-muted-foreground",
          )}
        >
          <span className={cell}>Person</span>
          <span className={cn(cell, wall)}>Company</span>
          <span className={cn(cell, wall, "max-sm:hidden")}>Work email</span>
          <span className={cn(cell, wall, "max-xl:hidden")}>Why now</span>
        </div>
        {people.map((p) => {
          const [light, body, shade] = colours[p.mark];
          return (
            <div
              key={p.name}
              className={cn(cols, "h-[76px] border-b border-[var(--rule)]")}
            >
              <span className={cn(cell, "gap-3")}>
                <Portrait face={p.face} className="size-10 shrink-0" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[16px] font-medium text-foreground">
                    {p.name}
                  </span>
                  <span className="block truncate text-[14px] text-muted-foreground">
                    {p.title}
                  </span>
                </span>
              </span>
              <span className={cn(cell, wall, "gap-2.5 text-[16px] text-foreground")}>
                <span
                  className="flex size-[22px] shrink-0 items-center justify-center rounded-[7px] text-[12px] font-bold"
                  style={{
                    color: p.mark === "yellow" ? "#5b3f00" : "#fff",
                    background: `linear-gradient(180deg, ${light} 0%, ${body} 70%)`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1.5px 0 ${shade}`,
                  }}
                >
                  {p.company[0]}
                </span>
                <span className="truncate">{p.company}</span>
              </span>
              <span className={cn(cell, wall, "text-[16px] text-foreground max-sm:hidden")}>
                <span className="truncate">{p.email}</span>
              </span>
              <span className={cn(cell, wall, "max-xl:hidden")}>
                <span
                  className="rounded-[8px] px-2.5 py-1 text-[14px] font-semibold leading-tight"
                  style={tag(p.why[1])}
                >
                  {p.why[0]}
                </span>
              </span>
            </div>
          );
        })}
    </div>
  );
}
