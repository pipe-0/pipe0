import { PlasticIcon } from "@/components/features/pipe-catalog/plastic-icon";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { FieldRowData } from "@/lib/catalog-entry.server";
import { typeWords } from "@/lib/field-kind";
import { cn, copyToClipboard } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { Fragment, lazy, type ReactNode, Suspense, useState } from "react";
import { toast } from "sonner";

const JsonExample = lazy(() => import("./json-example"));

/**
 * A field on one line: a picture of what it holds and the name to type. The
 * picture stands for the type, which it says in words when pointed at. What
 * the field is for shows when the name is hovered, so a list of fields stays
 * a list of names. A name is never cut short: a long one breaks after an
 * underscore.
 */
export function FieldRow({
  field,
  muted,
  end,
}: {
  field: FieldRowData;
  /** The field is not part of the request as it stands. */
  muted?: boolean;
  /** Sits at the far end of the line: the field's switch. */
  end?: ReactNode;
}) {
  const { name, type, kind, description, example } = field;

  const [showSuccess, setShowSuccess] = useState(false);
  const handleCopyToClipboard = () => {
    copyToClipboard(name);
    toast("✅ Copied");
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 1000);
  };

  return (
    <div className="group flex min-h-9 items-center gap-3 py-1.5">
      <div className="relative flex min-w-0 flex-1 items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <PlasticIcon
              name={kind}
              className={cn("transition-opacity", muted && "opacity-45")}
            />
          </TooltipTrigger>
          <TooltipContent>{typeWords(type, kind)}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <code
              className={cn(
                "min-w-0 cursor-default font-mono text-[13px] leading-[1.35] transition-colors",
                muted ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {name.split("_").map((part, index) => (
                <Fragment key={index}>
                  {index > 0 && (
                    <>
                      _<wbr />
                    </>
                  )}
                  {part}
                </Fragment>
              ))}
            </code>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">{description}</TooltipContent>
        </Tooltip>
        <span className="sr-only">, {typeWords(type, kind)}</span>
        {type === "json" && example !== undefined ? (
          <Sheet>
            <SheetTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-5 rounded-md text-[10px] font-medium px-1.5 text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
              >
                example
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full max-w-none md:max-w-150 lg:max-w-225 overflow-auto gap-0">
              <SheetHeader className="mb-0">
                <SheetTitle>Json Example</SheetTitle>
              </SheetHeader>
              <div className="grow overflow-auto">
                <Suspense>
                  <JsonExample value={example} />
                </Suspense>
              </div>
            </SheetContent>
          </Sheet>
        ) : null}
        <Button
          onClick={handleCopyToClipboard}
          variant="ghost"
          size="sm"
          aria-label="Copy field name"
          // Over the end of the line, so the name keeps the room.
          className={cn(
            "absolute right-0 top-1/2 size-5 -translate-y-1/2 bg-background opacity-0 shadow-[-6px_0_6px_var(--color-background)] transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
            showSuccess && "opacity-100",
          )}
        >
          {showSuccess ? (
            <Check className="size-3 text-green-500" />
          ) : (
            <Copy className="size-3 text-muted-foreground" />
          )}
        </Button>
      </div>
      {end}
    </div>
  );
}
