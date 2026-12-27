import { cn } from "@/lib/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * The liquid in the level cards' pictures (landing-story.tsx), moved by the
 * page itself.
 *
 * It was video for a day (1.2 MB for the three) and then a light that was
 * simply switched on. Florian, 2026-12-27: "maybe there's like a compromise
 * where [...] the fuel could go in as like a static image, and then we have
 * like an animation on top of it that symbolizes like something flowing,
 * something like a grainy gradient that's kind of shifting [...] where we
 * can be efficient and elegant at the same time."
 *
 * So the picture is a still, and the graphics chip moves what is liquid in
 * it. A stream is a strip of triangles laid along its two edges (`ribs`),
 * so every point of it knows how far along the stream it is and how far
 * across. From that, each frame: the still's own streaks sway across the
 * stream, three pearl tints and a soft light travel down it, and a fine
 * grain goes with them. `when` says for every place when the liquid gets
 * there, and that is how it runs in. The machine's belt is the empty belt
 * with one envelope on it, drawn as often as there are envelopes.
 *
 * It draws only while its card is open and on the screen. Without WebGL and
 * with reduced motion the still with the liquid in it is shown instead.
 * The pictures are made by assets/illustrations/levels/liquid.py, which has
 * the same edges (edges.py). All places are in units of a 600 by 800 plate.
 */

const media = "/media/website/illustrations";
const W = 600;
const H = 800;
const TAU = Math.PI * 2;
/** The pattern's length along a stream. */
const PERIOD = 300;

export type Level = "research" | "systems" | "infrastructure";
/** An edge of the stream and the other: left x, y, right x, y. */
type Rib = [number, number, number, number];

/** The streams, from the card's edge inward, and when their liquid runs from
 *  one end to the other, as points of the run-in. */
const streams: Record<Level, { ribs: Rib[]; runs: [number, number] }[]> = {
  research: [
    {
      runs: [0, 0.62],
      ribs: [
        [252, 840, 474, 840], [262, 800, 475, 800], [275, 765, 478, 770],
        [300, 726, 487, 745], [340, 696, 502, 722], [390, 670, 522, 698],
        [440, 652, 543, 672], [475, 638, 554, 648], [502, 619, 561, 625],
        [515, 602, 562, 603], [517, 588, 559, 583], [507, 573, 547, 546],
        [450, 524, 493, 488], [402, 479, 446, 443], [380, 458, 424, 422],
      ],
    },
  ],
  systems: [
    {
      runs: [0, 0.7],
      ribs: [
        [640, 368, 640, 470], [600, 364, 600, 466], [572, 362, 565, 459],
        [548, 353, 528, 440], [530, 338, 497, 414], [518, 318, 474, 386],
        [508, 293, 456, 354], [498, 263, 440, 317], [485, 232, 427, 282],
        [468, 200, 412, 248], [446, 169, 391, 216], [415, 142, 366, 195],
        [378, 126, 340, 185], [332, 119, 317, 183], [290, 127, 292, 187],
        [254, 146, 266, 198], [222, 174, 243, 218], [202, 204, 230, 240],
        [193, 235, 222, 262], [187, 265, 217, 285], [182, 290, 208, 304],
      ],
    },
  ],
  infrastructure: [
    {
      runs: [0, 0.5],
      ribs: [
        [168, 840, 428, 840], [170, 800, 413, 800], [170, 770, 402, 768],
        [163, 742, 385, 740], [150, 718, 360, 712], [128, 692, 325, 684],
        [106, 668, 285, 663], [90, 646, 245, 647], [79, 622, 205, 637],
        [75, 600, 165, 620], [76, 580, 140, 602], [82, 562, 132, 586],
        [94, 545, 139, 576], [114, 526, 152, 571], [146, 503, 165, 560],
      ],
    },
    {
      runs: [0.6, 0.74],
      ribs: [
        [375, 366, 442, 366], [377, 378, 439, 378], [386, 405, 436, 405],
        [395, 435, 432, 435], [400, 465, 431, 465], [401, 495, 431, 495],
        [399, 520, 433, 520],
      ],
    },
  ],
};

/** The magnifying glass's ring, and the coils in the machine's funnel. */
const RING = { x: 318, y: 365, rx: 93, ry: 87, wide: 16 / 90 };
const FUNNEL = { x: 175, y: 322, rx: 84, ry: 38 };
/** The part of the machine's picture that is its belt: x, y, width, height. */
const BELT = [220, 530, 280, 200] as const;

/* ---- The strips ---------------------------------------------------------- */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number, a: number, b: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Points across a strip, and numbers for each: its place (2), half the
 *  stream's width there as a way (2), how far across it is, its phase, when
 *  the liquid gets there, how much of it there is, and how far it sways. */
const ACROSS = 9;
const FLOATS = 9;

function strip(
  count: number,
  point: (i: number, v: number) => number[],
): { data: Float32Array; order: Uint16Array } {
  const data = new Float32Array((count + 1) * ACROSS * FLOATS);
  const order: number[] = [];
  for (let i = 0; i <= count; i++) {
    for (let j = 0; j < ACROSS; j++) {
      const at = i * ACROSS + j;
      data.set(point(i, (j / (ACROSS - 1)) * 2 - 1), at * FLOATS);
      if (i < count && j < ACROSS - 1) {
        order.push(at, at + 1, at + ACROSS, at + 1, at + ACROSS + 1, at + ACROSS);
      }
    }
  }
  return { data, order: new Uint16Array(order) };
}

/** A smooth line through the ribs, at `n` + 1 places. */
function along(ribs: Rib[], n: number) {
  const mid = ribs.map((r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]);
  const t = [0];
  for (let i = 1; i < ribs.length; i++) {
    t.push(t[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
  }
  const end = t[t.length - 1];
  const slope = (i: number, c: number) => {
    const a = Math.max(0, i - 1);
    const b = Math.min(ribs.length - 1, i + 1);
    return (ribs[b][c] - ribs[a][c]) / (t[b] - t[a]);
  };
  const places = Array.from({ length: n + 1 }, (_, k) => {
    const s = (k / n) * end;
    let i = 0;
    while (i < t.length - 2 && t[i + 1] < s) i++;
    const h = t[i + 1] - t[i];
    const u = (s - t[i]) / h;
    const rib = [0, 1, 2, 3].map((c) => {
      const [p, q] = [ribs[i][c], ribs[i + 1][c]];
      const [m, o] = [slope(i, c) * h, slope(i + 1, c) * h];
      return (
        (2 * u ** 3 - 3 * u * u + 1) * p +
        (u ** 3 - 2 * u * u + u) * m +
        (3 * u * u - 2 * u ** 3) * q +
        (u ** 3 - u * u) * o
      );
    });
    return { s, rib };
  });
  return { places, end };
}

function strips(level: Level) {
  let base = 0;
  let reached = 0;
  const made = streams[level].map(({ ribs, runs }, which) => {
    const n = 180;
    const { places, end } = along(ribs, n);
    // Length counted in the stream's own width: waves are long where it is
    // wide and near.
    const phase = [0];
    for (let i = 1; i <= n; i++) {
      const [a, b] = [places[i - 1].rib, places[i].rib];
      const step = Math.hypot(b[0] + b[2] - a[0] - a[2], b[1] + b[3] - a[1] - a[3]) / 2;
      const half = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2;
      phase.push(phase[i - 1] + step * Math.sqrt(40 / half));
    }
    const from = base;
    reached = phase[n];
    base += phase[n] + 150;
    // Where the liquid goes into the object, it goes over into the still.
    const last = { research: [48, 14], systems: [42, 8], infrastructure: which ? [34, 8] : [52, 6] }[level];
    const rim = places.reduce((a, b) =>
      Math.abs(b.rib[1] - 573) < Math.abs(a.rib[1] - 573) ? b : a,
    ).s;
    return strip(n, (i, v) => {
      const { s, rib } = places[i];
      const hx = (rib[2] - rib[0]) / 2;
      const hy = (rib[3] - rib[1]) / 2;
      const x = (rib[0] + rib[2]) / 2 + hx * v;
      const y = (rib[1] + rib[3]) / 2 + hy * v;
      let much = 1 - ease(s, end - last[0], end - last[1]);
      // The tap's collar is round, and in front of what comes out of it.
      if (which) much *= ease(y - (379 - 5 * ((x - 408) / 32) ** 2), 0, 9);
      const lead = 1 - Math.sqrt(Math.max(0, 1 - v * v));
      const due = runs[0] + (runs[1] - runs[0]) * (s / end + 0.075 * lead);
      // The rim of the glass's handle stays put.
      const sway = level === "research" ? 1 - 0.85 * Math.exp(-(((s - rim) / 9) ** 2)) : 1;
      return [x, y, hx, hy, v, (from + phase[i]) / PERIOD, due, much, sway];
    });
  });

  if (level === "research") {
    // The ring parts where the handle meets it, and closes opposite.
    const start = Math.atan2((428 - RING.y) / RING.ry, (403 - RING.x) / RING.rx);
    const round = (x: number) => Math.sqrt(x * x + 0.09) - 0.3;
    made.push(
      strip(120, (i, v) => {
        const a = (i / 120) * TAU - Math.PI;
        const off = Math.PI - Math.abs(Math.PI - ((((a - start) % TAU) + TAU) % TAU));
        const way = (round(off) + Math.PI - 0.3 - round(Math.PI - off)) / 2;
        const r = 1 + v * RING.wide;
        return [
          RING.x + Math.cos(a) * RING.rx * r,
          RING.y + Math.sin(a) * RING.ry * r,
          0, 0, v,
          (reached - 20 + way * 90) / PERIOD,
          0.6 + (0.26 * off) / Math.PI,
          1, 0,
        ];
      }),
    );
  }
  if (level === "systems") {
    // The coils turn: the same colours run round them, inward.
    made.push(
      strip(96, (i, v) => {
        const a = (i / 96) * TAU;
        const r = ((v + 1) / 2) * 0.98;
        const y = FUNNEL.y + Math.sin(a) * FUNNEL.ry * r;
        const much =
          (1 - ease(r, 0.8, 0.98)) * ease(y, 288, 298) * (1 - ease(y, 352, 362));
        // A sway below zero says "coil" to the shader.
        return [
          FUNNEL.x + Math.cos(a) * FUNNEL.rx * r, y,
          0, 0, 0, 1 + r * 0.9 + i / 96, 0.66 + 0.16 * r, much, -1,
        ];
      }),
    );
  }
  return made;
}

/* ---- The shaders --------------------------------------------------------- */

const head = `precision highp float;
const float TAU = 6.2831853;
float soft(float x, float a, float b) {
  float t = clamp((x - a) / (b - a), 0., 1.);
  return t * t * (3. - 2. * t);
}
`;

/** A rectangle of the plate. */
const flatVertex = `attribute vec2 corner; uniform vec4 box; varying vec2 at;
void main() {
  at = box.xy + corner * box.zw;
  gl_Position = vec4(at.x / 300. - 1., 1. - at.y / 400., 0., 1.);
}`;

/** The still with the liquid in it, as far as the liquid has come. */
const stillFragment = `${head}varying vec2 at;
uniform sampler2D wet, when; uniform float run, time, reading;
void main() {
  vec2 uv = at / vec2(600., 800.);
  vec3 c = texture2D(wet, uv).rgb;
  vec2 due = texture2D(when, uv).rg;
  float k = soft(run, due.x, due.x + due.y);
  if (reading > 0.) {
    vec2 r = (at - vec2(318., 365.)) / vec2(93., 87.);
    // The ring's light breathes with what runs through it.
    float halo = exp(-pow((length((at - vec2(318., 365.)) * vec2(1., 1.05)) - 92.) / 38., 2.));
    c = 1. - (1. - c) * (1. + .34 * (.05 + .5 * cos(TAU * (time - .55))) * halo);
    // And a light under the lens goes along the lines, as one reads.
    float x = dot(at - vec2(318., 365.), vec2(.955, -.297)) / 70.;
    float light = exp(-pow((x - mix(-1.7, 1.7, fract(time * .75))) / .34, 2.));
    light *= 1. - soft(length(r), .62, .84);
    c = mix(c, vec3(1., .955, .9), .62 * light * soft(run, .9, 1.04));
  }
  gl_FragColor = vec4(c, 1.) * k;
}`;

/** The empty belt, and the envelopes on their way along it. */
const beltFragment = `${head}varying vec2 at;
uniform sampler2D belt; uniform vec4 box; uniform float run, moved;
vec4 look(vec2 p, float half_) {
  vec2 uv = (p - box.xy) / box.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < .02 * half_ || uv.y > 1.) return vec4(0.);
  return texture2D(belt, vec2(uv.x, (uv.y + half_) * .5));
}
float over(vec2 a, vec2 b) {
  vec2 d = normalize(b - a);
  return dot(at - a, vec2(-d.y, d.x));
}
void main() {
  vec4 c = look(at, 0.);
  vec3 shade = clamp(c.rgb / vec3(.8, .765, .91), .4, 1.07);
  // Inside the opening, and not past the roller at the end.
  float open = soft(at.x, 225.8, 227.2)
    * soft(over(vec2(235.6, 564.4), vec2(275.6, 541.8)), 0., 1.6)
    * soft(-over(vec2(383., 721.), vec2(488., 664.)), 0., 9.);
  for (int i = -2; i < 3; i++) {
    float n = float(i) + moved;
    // Nearer is a little larger.
    vec2 mid = vec2(333.5, 629.);
    vec2 p = mid + (at - mid - n * vec2(68., 38.6)) / (1. + .035 * n);
    vec4 e = look(p, 1.);
    e = vec4(e.rgb * shade, e.a) * open;
    c = c * (1. - e.a) + e;
  }
  vec2 uv = (at - box.xy) / box.zw;
  float rim = soft(uv.x, 0., .04) * soft(1. - uv.x, 0., .04) * soft(uv.y, 0., .05) * soft(1. - uv.y, 0., .05);
  gl_FragColor = c * rim * soft(run, .84, 1.);
}`;

const liquidVertex = `attribute vec4 place; attribute vec4 flow; attribute float sways;
varying vec2 at, half_; varying vec4 f; varying float s;
void main() {
  at = place.xy; half_ = place.zw; f = flow; s = sways;
  gl_Position = vec4(at.x / 300. - 1., 1. - at.y / 400., 0., 1.);
}`;

const liquidFragment = `${head}varying vec2 at, half_; varying vec4 f; varying float s;
uniform sampler2D wet; uniform float run, time;
float lobe(float x, float w) { float q = sin(3.14159265 * x) / w; return exp(-q * q); }
float hash(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
vec3 tint(vec3 c, float a, float v, float amount, vec3 with) {
  return c * (1. - .54 * amount * lobe(a, .42) * (1. - with));
}
void main() {
  float v = f.x, a = f.y - time, amount = s < 0. ? .8 : 1.;
  float e = clamp(1. - v * v, 0., 1.);
  // The still's streaks sway; a sample never leaves the stream's edges.
  float q = TAU * a;
  float wave = .62 * sin(q + .8 * v) + .3 * sin(2. * q + 2.3 - 1.1 * v);
  float to = clamp(v + .36 * e * max(s, 0.) * wave, -1., 1.);
  vec3 c = texture2D(wet, (at + half_ * (to - v)) / vec2(600., 800.)).rgb;
  float hue = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = tint(c, a + .12 * v, v, amount, vec3(1., .808, .91));
  c = tint(c, a + .36 - .1 * v, v, amount, vec3(.84, .957, .98));
  c = tint(c, a + .68 + .14 * v, v, amount, vec3(1., .87, .808));
  // What is pumped: a soft light that travels.
  float w = (v + .2 + .22 * sin(q)) / .48;
  float light = lobe(a + .86 + .08 * v * v, .34) * exp(-w * w);
  c = 1. - (1. - c) * (1. - .72 * amount * light);
  // Grain, carried along with it.
  float wide = s > 0. ? length(half_) : 14.;
  vec2 cell = floor(vec2(a * 300. * wide / 40. + 4000., v * wide + 400.) / 1.05);
  c += (hash(cell) - .5) * (s > 0. ? .085 : .055) * e;
  float much = pow(e, .7) * f.w * soft(run, f.z, f.z + .03);
  if (s < 0.) much = f.w * (1. - soft(hue, .13, .2)) * soft(run, f.z, f.z + .1);
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.) * much;
}`;

/* ---- Drawing ------------------------------------------------------------- */

const load = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = src;
  });

type Uniforms = Record<string, number | readonly number[]>;

async function paint(canvas: HTMLCanvasElement, level: Level) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  if (!gl) return null;
  const files = ["wet", "when", ...(level === "systems" ? ["belt"] : [])];
  const images = await Promise.all(
    files.map((file) => load(`${media}/level-${level}-${file}.webp`)),
  );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
  images.forEach((img, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
  });

  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(made) ?? "no program");
    }
    return (set: Uniforms) => {
      gl.useProgram(made);
      files.forEach((file, unit) =>
        gl.uniform1i(gl.getUniformLocation(made, file), unit),
      );
      for (const [name, value] of Object.entries(set)) {
        const where = gl.getUniformLocation(made, name);
        if (typeof value === "number") gl.uniform1f(where, value);
        else gl.uniform4fv(where, value);
      }
      return made;
    };
  };
  const buffer = (data: Float32Array | Uint16Array, target: number) => {
    const made = gl.createBuffer();
    gl.bindBuffer(target, made);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return made;
  };

  const still = program(flatVertex, stillFragment);
  const belt = level === "systems" ? program(flatVertex, beltFragment) : null;
  const liquid = program(liquidVertex, liquidFragment);
  const corners = buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.ARRAY_BUFFER);
  const parts = strips(level).map(({ data, order }) => ({
    points: buffer(data, gl.ARRAY_BUFFER),
    order: buffer(order, gl.ELEMENT_ARRAY_BUFFER),
    count: order.length,
  }));

  /** Points an attribute at `size` numbers from the `from`th of each point. */
  const attribute = (of: WebGLProgram, name: string, size: number, from: number, each: number) => {
    const where = gl.getAttribLocation(of, name);
    if (where < 0) return;
    gl.enableVertexAttribArray(where);
    gl.vertexAttribPointer(where, size, gl.FLOAT, false, each * 4, from * 4);
  };
  const flat = (of: WebGLProgram) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    attribute(of, "corner", 2, 0, 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return (run: number, time: number, moved: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    flat(still({ run, time, box: [0, 0, W, H], reading: level === "research" ? 1 : 0 }));
    if (belt) flat(belt({ run, moved, box: BELT }));
    const of = liquid({ run, time });
    for (const part of parts) {
      gl.bindBuffer(gl.ARRAY_BUFFER, part.points);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.order);
      attribute(of, "place", 4, 0, FLOATS);
      attribute(of, "flow", 4, 4, FLOATS);
      attribute(of, "sways", 1, 8, FLOATS);
      gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
    }
  };
}

/** How long the liquid takes to run in, in seconds, and the wait before it,
 *  in which the card opens. */
const RUN = 1.7;
const WAIT = 0.22;
/** Lengths of the pattern a second, and envelopes a second. */
const SPEED = 0.36;
const ENVELOPES = 0.42;

/** The liquid over a level's dry picture. It fills its parent. */
export function Liquid({
  level,
  on,
  near,
}: {
  level: Level;
  /** Whether it runs: it runs in, flows on, and is gone when this ends. */
  on: boolean;
  /** Whether to fetch what it needs. */
  near: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const draw = useRef<Awaited<ReturnType<typeof paint>>>(null);
  const [state, setState] = useState<"none" | "ready" | "still">("none");
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = box.current;
    if (!near || reduced || !el || !el.clientWidth) return;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 size-full";
    // Sharp in the open card, which shows it up to 1.3 times as large.
    const wide = Math.min(900, el.clientWidth * 1.3 * Math.min(2, window.devicePixelRatio));
    canvas.width = Math.round(wide);
    canvas.height = Math.round((wide * H) / W);
    let gone = false;
    const fail = () => !gone && setState("still");
    canvas.addEventListener("webglcontextlost", fail);
    paint(canvas, level).then((made) => {
      if (gone) return;
      if (!made) return fail();
      draw.current = made;
      el.appendChild(canvas);
      setState("ready");
    }, fail);
    return () => {
      gone = true;
      draw.current = null;
      canvas.remove();
      canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext();
      setState("none");
    };
  }, [near, reduced, level]);

  useEffect(() => {
    if (!on || state !== "ready") return;
    // A phone's screen is small and its battery too: every other frame.
    const least = window.matchMedia("(pointer: coarse)").matches ? 30 : 0;
    let raf = 0;
    let last = 0;
    let clock = -WAIT;
    let time = 0;
    let moved = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (last && now - last < least) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      clock += dt;
      time += dt * SPEED;
      const run = clamp01(clock / RUN) ** 0.9 * 1.04;
      // The belt starts once the machine has been fed.
      moved = (moved + dt * ENVELOPES * ease(clock, RUN * 0.95, RUN * 1.5)) % 1;
      draw.current?.(run, time, moved);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, state]);

  return (
    <div
      ref={box}
      aria-hidden
      className={cn(
        "absolute inset-0 transition-opacity",
        on ? "opacity-100 duration-0" : "opacity-0 duration-500",
      )}
    >
      {(reduced || state === "still") && near && (
        <img
          src={`${media}/level-${level}-wet.webp`}
          alt=""
          className="absolute inset-0 size-full"
        />
      )}
    </div>
  );
}
