import type { ClipboardEvent, ComponentProps, ReactNode } from "react";
import { card, dotsStyle, type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function track(event: string, properties: Record<string, unknown>) {
  // posthog-js is loaded on demand (lib/posthog.client.ts).
  void import("posthog-js").then(({ default: posthog }) => {
    if (posthog.__loaded) posthog.capture(event, properties);
  });
}

/** A control's name above it. */
export const controlLabel = cn(type.small, "font-medium text-foreground");

/** The one number a tool's stage is there for: the largest thing on it. */
export const figure =
  "text-[40px] font-medium leading-none tracking-[-0.04em] sm:text-[56px]";

/**
 * The editor every free tool is: what the result is made from in a sidebar,
 * the result on a dotted stage beside it. A tool brings its input (a link, a
 * file), what stands on the stage, and whatever else its sidebar holds.
 *
 * On a phone the stage sits between the input and the rest, so the result
 * is in view right after the input is given.
 */
export function Editor({
  input,
  stage,
  children,
  className,
  ...props
}: {
  /** The tool's input, at the top of the sidebar. */
  input: ReactNode;
  stage: ReactNode;
  /** The rest of the sidebar, under the input. */
  children: ReactNode;
} & Omit<ComponentProps<"div">, "children">) {
  return (
    <div
      {...props}
      className={cn(
        card,
        "grid overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]",
        className,
      )}
    >
      <div className="flex flex-col gap-2 border-b border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-1 lg:border-r">
        {input}
      </div>

      <div
        className="flex items-center justify-center p-5 sm:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[560px]"
        style={dotsStyle}
      >
        {stage}
      </div>

      <div className="flex flex-col gap-6 border-t border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-2 lg:border-r lg:border-t-0">
        {children}
      </div>
    </div>
  );
}

/**
 * The input of a tool that starts from a link: the field, a line on which
 * link is meant, the button, and what went wrong. A link that is pasted is
 * handed to `onPaste` first; when that takes it (returns true), the tool
 * has started on it and no click is needed.
 */
export function LinkInput({
  id,
  label,
  placeholder,
  help,
  value,
  onChange,
  onPaste,
  onSubmit,
  loading,
  action,
  error,
}: {
  id: string;
  label: string;
  placeholder: string;
  help: ReactNode;
  value: string;
  onChange: (value: string) => void;
  onPaste: (text: string) => boolean;
  onSubmit: () => void;
  loading: boolean;
  /** The button's label. */
  action: string;
  error?: string;
}) {
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={id} className={controlLabel}>
        {label}
      </label>
      <Input
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
          if (onPaste(event.clipboardData.getData("text"))) event.preventDefault();
        }}
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${id}-help`}
        className="h-10 bg-background text-[16px] md:text-[16px]"
      />
      <p id={`${id}-help`} className={cn(type.small, "pb-1 text-muted-foreground")}>
        {help}
      </p>
      <Button type="submit" variant="cta" size="lg" disabled={loading}>
        {loading ? "Loading" : action}
      </Button>
      {error && (
        <p role="alert" className={cn(type.small, "text-destructive")}>
          {error}
        </p>
      )}
    </form>
  );
}
