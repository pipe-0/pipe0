import { Image } from "@/components/image";
import { cn } from "@/lib/utils";

/**
 * The Ask AI character: a soft clay figure (assets/illustrations/buddy.py) in
 * a round avatar. Its face is drawn here, not in the render, so it can blink.
 * It is the assistant's one face, on the button that opens the chat and in
 * the chat's header.
 *
 * Drawn at 40px; `className` may scale it with `zoom`, which keeps the face's
 * pixel offsets in proportion. `bob` makes the whole figure bob gently. Both
 * motions stop under reduced motion.
 */
export function BuddyAvatar({ bob = true, className }: { bob?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "relative size-10 shrink-0 overflow-hidden rounded-full border border-[var(--rule)] bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#eef0ff_70%,#e2e6fb_100%)]",
        className,
      )}
    >
      <span
        className={cn(
          "absolute left-1/2 top-[-1px] block size-[54px] -translate-x-1/2",
          bob && "buddy-bob",
        )}
      >
        <Image
          src="/media/website/illustrations/buddy.png"
          alt=""
          width={640}
          height={640}
          sizes="54px"
          className="size-[54px] brightness-[1.05] saturate-[1.15]"
        />
        {/* Face: two eyes and a small smile, placed on the body. */}
        <span className="buddy-blink absolute left-[41%] top-[48%] h-[5px] w-[3.5px] rounded-full bg-[#1c2333]" />
        <span className="buddy-blink absolute left-[56%] top-[48%] h-[5px] w-[3.5px] rounded-full bg-[#1c2333]" />
        <span className="absolute left-[46%] top-[58%] h-[3px] w-[6px] rounded-b-full border-b-[1.5px] border-[#1c2333]" />
      </span>
    </span>
  );
}
