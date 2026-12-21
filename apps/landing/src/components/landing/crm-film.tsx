import { useRef, type CSSProperties } from "react";
import {
  DARK,
  Face,
  LIFT,
  OURS,
  S,
  Swap,
  abs,
  clamp01,
  ease,
  prog,
  useFilmFrame,
  useSceneScale,
  useSkyHour,
} from "@/components/landing/film-kit";

/**
 * The film on /crm-enrichment: a steady stream of new records, each one
 * filled in as it lands.
 *
 * A Salesforce contact list, full from the first frame, and over it the
 * agent's bar with the one standing instruction the team gave: fill in
 * every new contact. The list is close, as the homepage film's sheet is:
 * large rows and portraits, the window running on past the frame's foot,
 * so only the newest few records are in view and the rest of the history
 * is below.
 *
 * Every two seconds a contact is created somewhere (a form, an import, a
 * sales call) and lands at the top of the list. It arrives as what the CRM
 * was given, an email address and nothing else, on a thin line. Then it
 * grows into a record in place: a face, a name, the email moving under it,
 * and the cells filling from left to right: the job title and the
 * company's size from data providers, paid seats from the team's own
 * database. The row is lit while it is new and settles as the next one
 * arrives and pushes it back. And the list is kept current, not only
 * filled: a little later, where a person has moved on, the old title is
 * struck through in place and the new one written in indigo.
 *
 * Florian, 2026-12-21, on the three product films: round 2's camera
 * (zoom, blur, a window running off the screen, the same on every page)
 * was noise; round 3 kept every window still, lost the depth that made
 * the films feel made, and faded to loop. Round 4 tilted the list in 3D,
 * which he called the worst yet and not of the brand: the homepage film's
 * depth is size, flat and front-on. So this film is close and flat, and
 * its motion is vertical: records drop in at the top and push the rest
 * down. The signals film moves sideways, with time; the workflows film
 * grows a card into a window.
 *
 * It loops without a seam by construction: eight contacts take turns, and
 * every frame is a function of where the stream is in that cycle.
 *
 * Same stage as the other films (film-kit.tsx): 1200x500, 30 frames a
 * second, ?film=<frame>. A phone gets `CrmStill`.
 */

const ASK =
  "Fill in every new contact: job title, company size, and paid seats from our Postgres.";

type Contact = {
  name: string;
  /** Its square in faces.webp. */
  face: number;
  email: string;
  title: string;
  company: string;
  employees: string;
  /** Paid seats in the team's own database; none if not a customer. */
  seats?: number;
  /** The title it was created with, where the person has since moved on:
   *  pipe0 keeps it current, in place, a while after it landed. */
  was?: string;
};

const CONTACTS: Contact[] = [
  { name: "Noah Becker", face: 1, email: "noah@oakridge.so", title: "VP Growth", company: "Oakridge", employees: "180", seats: 12 },
  { name: "Grace Mensah", face: 6, email: "grace@cobalt.io", title: "Director of Sales", was: "Sales Manager", company: "Cobalt", employees: "320", seats: 64 },
  { name: "Jonas Weber", face: 3, email: "jonas@brightline.co", title: "Head of RevOps", company: "Brightline", employees: "22" },
  { name: "Lucia Ferraro", face: 0, email: "lucia@fernhill.com", title: "Head of Growth", company: "Fernhill", employees: "240", seats: 40 },
  { name: "Daniel Reyes", face: 5, email: "daniel@northwind.io", title: "Chief Revenue Officer", was: "VP Sales", company: "Northwind", employees: "410", seats: 120 },
  { name: "Tom Albrecht", face: 7, email: "tom@kestrel.dev", title: "Founder", company: "Kestrel", employees: "12" },
  { name: "Amara Okafor", face: 2, email: "amara@vireo.app", title: "VP Marketing", company: "Vireo", employees: "95", seats: 8 },
  { name: "Maya Lindqvist", face: 4, email: "maya@heliolabs.com", title: "Head of Growth", company: "Helio Labs", employees: "85", seats: 25 },
];

/* ---- Time, in frames ---- */

/** A new contact every this many frames. */
const EVERY = 60;
const DURATION = EVERY * CONTACTS.length;
/** Within an arrival: the room opens, then the record grows. */
const ROOM_F = 14;
const FACE_F = 16;
const NAME_F = 20;
const cellAt = (c: number) => 28 + c * 6;
/** When a record whose person has moved on gets its title brought
 *  current: two places down the list, so it happens where it can be read,
 *  apart from the arrival at the top. */
const CURRENT = 2 * EVERY + 30;
/** A reduced-motion visitor sees a record just filled. */
const STILL = EVERY * 3 + 56;

/* ---- Geometry ---- */

/** The list runs on below the scene's 500 and is cut off by the sky's
 *  edge. */
const DEPTH = 700;
const W = { x: 80, y: 30, w: 1040 };
const BAR = 58;
const HEAD = 54;
const LABELS = 40;
const ROW = 84;
const HEADY = W.y + BAR;
const LABELY = HEADY + HEAD;
const ROWS = LABELY + LABELS;
const COL = { name: 104, title: 440, company: 680, employees: 850, seats: 970 };
/** Rows past this one are below the frame. */
const SHOWN = 5;

/* ---- Parts ---- */

const cell = (x: number, extra?: CSSProperties): CSSProperties =>
  abs({
    left: x,
    top: 0,
    height: ROW,
    display: "flex",
    alignItems: "center",
    fontSize: 16.5,
    color: S.ink,
    whiteSpace: "nowrap",
    ...extra,
  });

/** One record. `age` is frames since it landed; a record older than its
 *  own arrival is full. */
function Record({ c, y, age, fade }: { c: Contact; y: number; age: number; fade: number }) {
  const room = ease(prog(age, 0, ROOM_F));
  const face = ease(prog(age, FACE_F, 10));
  const named = ease(prog(age, NAME_F, 12));
  const fill = (k: number) => ease(prog(age, cellAt(k), 9));
  /* Lit while it is the newest, settling as the next one comes. */
  const lit = clamp01(room) * (1 - prog(age, EVERY + 6, 24));
  const value = (k: number): CSSProperties => ({
    opacity: fill(k),
    transform: `translateY(${(1 - fill(k)) * 5}px)`,
  });
  return (
    <div
      style={abs({
        left: W.x,
        top: y,
        width: W.w,
        height: ROW,
        opacity: fade * room,
      })}
    >
      <div
        style={abs({
          inset: 0,
          background: `rgba(59,73,224,${0.06 * lit})`,
        })}
      />
      <div
        style={abs({
          left: 0,
          right: 0,
          bottom: 0,
          height: 1,
          background: S.soft,
        })}
      />
      {/* The face, where the CRM had a grey disc. */}
      <span
        style={abs({
          left: COL.name - W.x,
          top: ROW / 2 - 24,
          width: 48,
          height: 48,
          borderRadius: 24,
          background: S.soft,
        })}
      />
      <span
        style={abs({
          left: COL.name - W.x,
          top: ROW / 2 - 24,
          width: 48,
          height: 48,
          opacity: face,
          transform: `scale(${0.85 + 0.15 * face})`,
        })}
      >
        <Face index={c.face} x={0} y={0} size={48} radius={24} />
      </span>
      {/* The name comes in above the email, which moves down under it. */}
      <span
        style={abs({
          left: COL.name - W.x + 64,
          top: ROW / 2 - 25,
          fontSize: 19,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          lineHeight: "26px",
          color: S.ink,
          opacity: named,
          whiteSpace: "nowrap",
        })}
      >
        {c.name}
      </span>
      <span
        style={abs({
          left: COL.name - W.x + 64,
          top: ROW / 2 - 13 + 14 * named,
          fontSize: 17 - 2.5 * named,
          lineHeight: "24px",
          color: S.muted,
          whiteSpace: "nowrap",
        })}
      >
        {c.email}
      </span>
      {c.was && age >= CURRENT ? (
        <Swap
          frame={age}
          at={CURRENT}
          x={COL.title - W.x}
          y={ROW / 2}
          size={16.5}
          from={c.was}
          to={c.title}
          strike
          pace={1.2}
          was={S.ink}
        />
      ) : (
        <span style={cell(COL.title - W.x, value(0))}>{c.was ?? c.title}</span>
      )}
      <span style={cell(COL.company - W.x, value(1))}>{c.company}</span>
      <span style={cell(COL.employees - W.x, value(2))}>{c.employees}</span>
      <span
        style={cell(COL.seats - W.x, {
          ...value(3),
          color: c.seats ? OURS : S.muted,
          fontWeight: c.seats ? 600 : 400,
        })}
      >
        {c.seats ?? "Not a customer"}
      </span>
      {/* Until it is filled, each empty cell shows as a soft bar. */}
      {[COL.title, COL.company, COL.employees, COL.seats].map((x, k) => (
        <span
          key={x}
          style={abs({
            left: x - W.x,
            top: ROW / 2 - 6,
            width: k === 0 ? 150 : 72,
            height: 12,
            borderRadius: 5,
            background: S.soft,
            opacity: 1 - fill(k),
          })}
        />
      ))}
    </div>
  );
}

/** A column's name in the list's head. */
const label = (x: number, extra?: CSSProperties): CSSProperties =>
  abs({
    left: x,
    top: LABELY,
    lineHeight: `${LABELS}px`,
    fontSize: 13,
    fontWeight: 500,
    color: S.muted,
    ...extra,
  });

/* ---- The film ---- */

export function CrmFilm() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, STILL);
  useSceneScale(host);

  /* The sky warms a little each time a record lands, on the cycle. */
  const phase = frame % EVERY;
  useSkyHour(host, 1, 0.12 + 0.1 * Math.sin((Math.PI * 2 * frame) / DURATION));

  /* Where the stream is: the newest record, and how far the room for it
     has opened. */
  const newest = Math.floor(frame / EVERY);
  const room = ease(prog(phase, 0, ROOM_F));

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="A Salesforce contact list, leaning back so older records recede into depth, under an agent's bar that says: fill in every new contact: job title, company size, and paid seats from our Postgres. New contacts keep landing at the top of the list, each with only an email address. Each grows into a full record in place: a face and a name, then the job title, the company, its size, and paid seats from the team's own database."
    >
      <div
        className="hero-scene-inner"
        aria-hidden
      >
        <div style={abs({ left: 0, top: 0, width: 1200, height: DEPTH })}>
          {/* ---- The window ---- */}
          <div
            style={abs({
              left: W.x,
              top: W.y,
              width: W.w,
              height: DEPTH - W.y,
              borderRadius: 18,
              background: "#fff",
              boxShadow: LIFT,
            })}
          />

          {/* ---- The agent's bar, with the team's one instruction ---- */}
          <div
            style={abs({
              left: W.x,
              top: W.y,
              width: W.w,
              height: BAR,
              borderRadius: "18px 18px 0 0",
              background: DARK,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)",
            })}
          />
          <img
            src="/media/website/icons/agent.webp"
            alt=""
            style={abs({
              left: W.x + 18,
              top: W.y + BAR / 2 - 15,
              width: 30,
              height: 30,
              maxWidth: "none",
            })}
          />
          <span
            style={abs({
              left: W.x + 60,
              top: W.y + BAR / 2 - 12,
              lineHeight: "24px",
              fontSize: 16.5,
              color: "#eceefa",
              whiteSpace: "nowrap",
            })}
          >
            {ASK}
          </span>

          {/* ---- The CRM's own head ---- */}
          <img
            src="/media/reviews/logos/salesforce.svg"
            alt=""
            style={abs({
              left: W.x + 24,
              top: HEADY + HEAD / 2 - 12,
              width: 35,
              height: 24,
              maxWidth: "none",
            })}
          />
          <span
            style={abs({
              left: W.x + 70,
              top: HEADY + HEAD / 2 - 12,
              lineHeight: "24px",
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              color: S.ink,
            })}
          >
            Contacts
          </span>
          <span
            style={abs({
              right: 1200 - (W.x + W.w) + 24,
              top: HEADY + HEAD / 2 - 12,
              lineHeight: "24px",
              fontSize: 14,
              color: S.muted,
            })}
          >
            Newest first
          </span>
          <span
            style={abs({
              left: W.x,
              top: LABELY,
              width: W.w,
              height: LABELS,
              background: S.head,
              boxShadow: `0 -1px 0 ${S.line}, 0 1px 0 ${S.line}`,
            })}
          />
          <span style={label(COL.name)}>Name</span>
          <span style={label(COL.title)}>Job title</span>
          <span style={label(COL.company)}>Company</span>
          <span style={label(COL.employees)}>Employees</span>
          <span style={label(COL.seats, { color: OURS })}>Paid seats</span>

          {/* ---- The records, newest on top ---- */}
          {Array.from({ length: SHOWN + 1 }, (_, k) => {
            const i = newest - k;
            const c = CONTACTS[((i % CONTACTS.length) + CONTACTS.length) % CONTACTS.length];
            const age = phase + k * EVERY;
            const y = k === 0 ? ROWS : ROWS + (k - 1 + room) * ROW;
            /* The frame's foot cuts the list; nothing fades. */
            return <Record key={k} c={c} y={y} age={age} fade={1} />;
          })}
        </div>
      </div>
    </div>
  );
}

/* ---- The still ---- */

/**
 * What a phone shows in place of the film: the agent's bar over the
 * Salesforce list, three records filled in. Plain markup that the server
 * prints as it stands (see `HeroStill`).
 */
export function CrmStill() {
  const rows = [CONTACTS[4], CONTACTS[1], CONTACTS[3]];
  return (
    <div
      role="img"
      aria-label="An agent told to fill in every new contact: job title, company size, and paid seats from the team's Postgres. Under it a Salesforce contact list, newest first, every record filled in."
      className="overflow-hidden rounded-[16px] bg-white text-left shadow-[0_1px_2px_rgba(20,26,90,0.12),0_18px_40px_-18px_rgba(20,26,90,0.45)]"
    >
      <div aria-hidden>
        <p
          className="flex items-start gap-2.5 px-4 py-3.5 text-[13.5px] leading-[1.5]"
          style={{ background: DARK, color: "#eceefa" }}
        >
          <img
            src="/media/website/icons/agent.webp"
            alt=""
            className="mt-px size-5 max-w-none shrink-0"
          />
          <span className="text-pretty">{ASK}</span>
        </p>
        <p
          className="flex items-center gap-2.5 px-4 py-3 text-[15px] font-semibold"
          style={{ color: S.ink }}
        >
          <img
            src="/media/reviews/logos/salesforce.svg"
            alt=""
            className="h-4 w-auto max-w-none"
          />
          Contacts
        </p>
        <ul>
          {rows.map((c) => (
            <li
              key={c.name}
              className="flex items-center gap-3 border-t px-4 py-3"
              style={{ borderColor: S.line }}
            >
              <span className="relative size-8 shrink-0">
                <Face index={c.face} x={0} y={0} size={32} radius={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className="block text-[14.5px] font-semibold"
                  style={{ color: S.ink }}
                >
                  {c.name}
                </span>
                <span className="block truncate text-[13px]" style={{ color: S.muted }}>
                  {c.title} · {c.company}
                </span>
              </span>
              {c.seats && (
                <span
                  className="shrink-0 text-right text-[13px] leading-tight font-semibold"
                  style={{ color: OURS }}
                >
                  {c.seats}
                  <span className="block font-normal" style={{ color: S.muted }}>
                    paid seats
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
