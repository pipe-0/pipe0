import { frame } from "@/components/grid";
import { cn } from "@/lib/utils";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * The sun coming up behind pipe0's card, on the homepage.
 *
 * It ends what the well begins (landing-well.tsx). There the clouds go down
 * into a light; here the same light comes up again, and the card's top edge
 * is the horizon. It says one thing, "this is nicer" (Florian, 2026-12-27:
 * "the rising sun actually adds to the clarity").
 *
 * For a day there was a storm over the slow tools before it, with rain and
 * lightning. Florian: "a bit much", it "distract[s] too much from the
 * content" and does not "add to the clarity of the product".
 *
 * It is on the paper only, never in front of a card or in one, and it moves
 * with the scrolling and stands when the page does. With reduced motion the
 * sun is up.
 */

const media = "/media/website/well";

/** The card the sun comes up behind. The room above it is the sky. */
export function Sunrise({ children }: { children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: zone,
    offset: ["start 0.9", "start 0.12"],
  });
  const up = useTransform(scrollYProgress, (p) => {
    const t = still ? 1 : p;
    return t * t * (3 - 2 * t);
  });
  const rise = useTransform(up, [0, 1], [150, -14]);
  const spread = useTransform(up, [0, 1], [0.55, 1.12]);
  const light = useTransform(up, [0, 0.25, 1], [0, 0.45, 1]);
  const left = useTransform(up, [0, 1], ["6vw", "-4vw"]);
  const right = useTransform(up, [0, 1], ["-6vw", "4vw"]);

  return (
    <div ref={zone} className="relative isolate pt-56 sm:pt-80">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-40 -top-40 -z-10 overflow-x-clip"
      >
        {/* The horizon is the card's top edge: 160px of spill and the sky. */}
        <div className="absolute inset-x-0 top-96 sm:top-[30rem]">
          <motion.div
            className="absolute left-1/2 top-0 -ml-[1100px] -mt-[430px] h-[860px] w-[2200px] bg-[radial-gradient(closest-side,rgba(255,206,186,0.62)_0%,rgba(246,196,214,0.44)_34%,rgba(203,192,247,0.28)_66%,rgba(203,192,247,0)_100%)] max-sm:-ml-[480px] max-sm:w-[960px]"
            style={{ opacity: light, scale: spread }}
          />
          <motion.div
            className="absolute left-1/2 top-0 -ml-[300px] -mt-[300px] size-[600px] bg-[radial-gradient(closest-side,rgba(255,250,244,1)_0%,rgba(255,240,226,0.96)_30%,rgba(255,214,192,0.62)_52%,rgba(250,196,206,0.26)_76%,rgba(250,196,206,0)_100%)] max-sm:-ml-[210px] max-sm:-mt-[210px] max-sm:size-[420px]"
            style={{ opacity: light, y: rise }}
          />
          <motion.img
            src={`${media}/cloud-4.webp`}
            alt=""
            loading="lazy"
            className="absolute -top-[150px] left-[14%] w-[190px] max-sm:left-[8%] max-sm:w-[110px]"
            style={{ x: left }}
          />
          <motion.img
            src={`${media}/cloud-3.webp`}
            alt=""
            loading="lazy"
            className="absolute -top-[205px] right-[17%] w-[150px] max-sm:right-[9%] max-sm:w-[90px]"
            style={{ x: right }}
          />
        </div>
      </div>
      <div className={frame}>{children}</div>
    </div>
  );
}
