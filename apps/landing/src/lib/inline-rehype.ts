import { hasInline, readInline } from "./inline";

/**
 * Sets the pictures written in an MDX file's text (`:square-icon:`,
 * lib/inline.ts) as `<Inline>` elements, when the file is compiled. The
 * page that draws the file passes the component (components/inline.tsx),
 * and the component checks that there is a picture of that name. This step
 * does not know the list: it is built into the dev server once, with
 * source.config.ts, and a picture added later would be unknown to it.
 *
 * It runs on the finished HTML tree, after the .md version of the page has
 * been taken from the markdown. That version keeps the names as written,
 * and `withoutInline` takes them out.
 *
 * Code is left alone. A markdown heading (`## …`) cannot hold a picture:
 * its text is also its address and its line in the table of contents. The
 * titles of sections, passages and notes can.
 */

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  value?: string;
  children?: Node[];
  position?: unknown;
  /* An MDX element's name and what it is given. */
  name?: string;
  attributes?: { type: string; name: string; value: string }[];
};

type File = { fail(reason: string, place?: unknown): never };

const code = new Set(["pre", "code"]);
const heading = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

export function rehypeInline() {
  return (tree: Node, file: File) => {
    const set = (node: Node, inHeading: boolean) => {
      if (!node.children) return;
      node.children = node.children.flatMap((child): Node[] => {
        if (child.type === "element" && code.has(child.tagName ?? ""))
          return [child];
        if (child.type !== "text" || !hasInline(child.value ?? "")) {
          set(
            child,
            inHeading ||
              (child.type === "element" && heading.has(child.tagName ?? "")),
          );
          return [child];
        }
        if (inHeading)
          file.fail(
            "A markdown heading cannot hold a picture such as :square-icon:. Put it in the text under the heading, or in the title of a section, a passage or a note.",
            child.position,
          );
        return readInline(child.value ?? "").map((part) =>
          typeof part === "string"
            ? { type: "text", value: part }
            : {
                // A picture and its word, kept on one line.
                type: "element",
                tagName: "span",
                properties: { className: ["whitespace-nowrap"] },
                children: part.map((piece) =>
                  typeof piece === "string"
                    ? { type: "text", value: piece }
                    : {
                        type: "mdxJsxTextElement",
                        name: "Inline",
                        attributes: [
                          {
                            type: "mdxJsxAttribute",
                            name: "name",
                            value: piece.picture,
                          },
                        ],
                        children: [],
                      },
                ),
              },
        );
      });
    };
    set(tree, false);
  };
}
