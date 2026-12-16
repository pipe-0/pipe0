import type { PlaygroundData } from "@/lib/catalog-entry.server";
import {
  playgroundBody,
  type PlaygroundEntry,
  playgroundResponse,
  playgroundStart,
  type PlaygroundState,
} from "@/lib/playground";
import type { CodeExample } from "@/lib/request-snippets";
import { useEffect, useMemo, useState } from "react";

/*
 * A catalog page's playground: the providers, input fields and output fields
 * it lists can be switched, and the request and the sample response follow.
 * Nothing is sent. The page starts on the entry's example request, which is
 * what the prerendered HTML and the Markdown twin show.
 */

/** Things a reader switches on and off. */
export type Lever = {
  on: (id: string) => boolean;
  /** The only one still on of those that need one. It cannot be switched off. */
  last: (id: string) => boolean;
  toggle: (id: string) => void;
};

/** A waterfall's providers: switched, and put in another order. */
export type ProviderLever = Lever & {
  /** Every provider, in the order the request tries them. */
  order: string[];
  reorder: (order: string[]) => void;
};

/** One setting of the request as a whole. */
export type Setting = { on: boolean; toggle: () => void };

type List = "providers" | "inputs" | "outputs";

export function usePlayground({
  start,
  examples,
  entry,
}: {
  /** Null where the entry has no example request (it is deprecated). */
  start: PlaygroundData | null;
  /** The example request in every language, written at prerender. */
  examples: CodeExample[];
  entry: PlaygroundEntry;
}) {
  const [on, setOn] = useState(() => playgroundStart(start, entry));

  const [body, response] = useMemo(
    () =>
      start
        ? [
            playgroundBody(start, on, entry),
            playgroundResponse(start, on, entry),
          ]
        : [null, null],
    [start, entry, on],
  );
  const changed = !!start && body !== start.body;

  // The code writers are loaded when the request first changes. Until then
  // the page shows the code written at prerender.
  const [live, setLive] = useState<CodeExample[]>();
  useEffect(() => {
    if (!start || !changed) return;
    let current = true;
    import("@/lib/request-snippets").then(({ requestSnippets }) => {
      if (current) setLive(requestSnippets(start.path, body, on.full));
    });
    return () => {
      current = false;
    };
  }, [start, changed, body, on.full]);

  /**
   * A lever on one list. `needsOne` names the ids of which one must stay on:
   * all of the list by default, none for a list a request may leave empty.
   */
  const lever = (list: List, needsOne?: string[]): Lever => {
    const peers = on[list].filter((id) => needsOne?.includes(id) ?? true);
    return {
      on: (id) => on[list].includes(id),
      last: (id) => peers.length === 1 && peers[0] === id,
      toggle: (id) =>
        setOn((now: PlaygroundState) => ({
          ...now,
          [list]: now[list].includes(id)
            ? now[list].filter((other) => other !== id)
            : [...now[list], id],
        })),
    };
  };

  const setting = (key: "widgets" | "full"): Setting => ({
    on: on[key],
    toggle: () => setOn((now) => ({ ...now, [key]: !now[key] })),
  });

  const providers: ProviderLever | undefined =
    start && entry.providers.length > 0
      ? {
          ...lever("providers"),
          order: on.order,
          reorder: (order) => setOn((now) => ({ ...now, order })),
        }
      : undefined;

  return {
    providers,
    /**
     * The lever on a group of input fields. Where the pipe needs at least one
     * of the group, one of them stays on.
     */
    inputs: start
      ? (group: { condition: string; fields: { name: string }[] }) =>
          lever(
            "inputs",
            group.condition === "atLeastOne"
              ? group.fields.map((field) => field.name)
              : [],
          )
      : undefined,
    outputs: start && entry.outputs.length > 0 ? lever("outputs") : undefined,
    /** Whether the request asks for display data, where there is a request. */
    widgets: start ? setting("widgets") : undefined,
    /** Whether the request spells out every option, defaults included. */
    full: start ? setting("full") : undefined,
    examples: changed ? (live ?? examples) : examples,
    response,
    changed,
    reset: () => setOn(playgroundStart(start, entry)),
  };
}

export type Playground = ReturnType<typeof usePlayground>;
