import { DynamicCodeBlock } from "@/components/features/docs/dynamic-code-block";
import type { Playground as Play } from "@/components/features/pipe-catalog/use-playground";
import { Button } from "@/components/ui/button";
import type { CodeExample } from "@/lib/request-snippets";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
import { TabsContent } from "fumadocs-ui/components/tabs.unstyled";
import type { ReactNode } from "react";

/** The snippet generator's language ids, as a reader names them. */
const LANGUAGES: Record<string, string> = {
  javascript: "JavaScript",
  python: "Python",
  shell: "cURL",
  go: "Go",
  php: "PHP",
  http: "HTTP",
};

const nameOf = ({ language }: CodeExample) => LANGUAGES[language] ?? language;
/** What the language is remembered under, on every catalog page. */
const valueOf = (example: CodeExample) => nameOf(example).toLowerCase();

const RULE = "border-[var(--rule)]";

/**
 * A catalog entry's playground: one window that holds the request, what comes
 * back, and everything a reader can set on the request. The request stands
 * first and widest. Beside it, the settings: the language it is written in,
 * then whatever the page passes as `children` (who is called, what goes in,
 * what comes back). A switch there rewrites the request and the response.
 *
 * The window is the docs' own tabbed code frame, so the language a reader
 * picks stays picked on every other catalog page. An entry with no example
 * request (a deprecated one) keeps the settings as a plain list.
 */
export function Playground({
  play,
  hint,
  response,
  children,
}: {
  play: Play;
  /** What else a request can do, in a sentence beside its name. */
  hint?: ReactNode;
  /** The sample response, where the entry's fields allow one. */
  response: string | null;
  /** The settings, each a `Section`. */
  children: ReactNode;
}) {
  const { examples } = play;
  const [first] = examples;

  return (
    <Tabs
      groupId="request-language"
      persist
      defaultValue={first && valueOf(first)}
      className={cn(
        // `clip` and not `hidden`, so the settings can stay in view.
        "my-0 overflow-clip bg-[var(--well)]",
        RULE,
        first
          ? "@4xl:grid @4xl:grid-cols-[minmax(0,1fr)_23rem] @4xl:grid-rows-[auto_1fr]"
          : "max-w-[26rem]",
      )}
    >
      {first && (
        <div
          className={cn(
            "min-w-0 border-b @4xl:border-r",
            RULE,
            !response && "@4xl:row-span-2 @4xl:border-b-0",
          )}
        >
          {examples.map((example) => (
            <TabsContent
              key={example.language}
              value={valueOf(example)}
              forceMount
              className="outline-none data-[state=inactive]:hidden"
            >
              <DynamicCodeBlock
                pane
                title="Request"
                hint={hint}
                // Room for most requests a reader can switch together, so
                // the window keeps its height while they do. A longer one
                // grows, and the longest scroll. Less room where the
                // settings stand below the request and not beside it.
                viewportClassName="min-h-[20rem] max-h-[52rem] @4xl:min-h-[35rem]"
                code={example.code}
                lang={example.language === "shell" ? "bash" : example.language}
                actions={
                  play.changed && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[12.5px] text-muted-foreground"
                      onClick={play.reset}
                    >
                      Reset
                    </Button>
                  )
                }
              />
            </TabsContent>
          ))}
        </div>
      )}

      <div
        className={cn(
          "min-w-0",
          first && "@4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1",
          response && cn("border-b @4xl:border-b-0", RULE),
        )}
      >
        <div className="@4xl:sticky @4xl:top-4 @4xl:max-h-[calc(100dvh-2rem)] @4xl:overflow-y-auto">
          {first && (
            <TabsList
              aria-label="Language"
              className={cn(
                "h-9.5 items-stretch gap-3 overflow-y-hidden border-b",
                RULE,
              )}
            >
              {examples.map((example) => (
                <TabsTrigger
                  key={example.language}
                  value={valueOf(example)}
                  className="py-0 text-[13px]"
                >
                  {nameOf(example)}
                </TabsTrigger>
              ))}
            </TabsList>
          )}
          {/* Two columns of settings where the window is wide but the
              request stands above them. */}
          <div className="grid items-start gap-3.5 px-3.5 pb-4 pt-2 @2xl:grid-cols-2 @4xl:grid-cols-1">
            {children}
          </div>
        </div>
      </div>

      {response && (
        <div className={cn("min-w-0 @4xl:col-start-1 @4xl:border-r", RULE)}>
          <DynamicCodeBlock pane title="Response" lang="jsonc" code={response} />
        </div>
      )}
    </Tabs>
  );
}
