/*
 * What a request returns once it has run, as a sample to read beside the
 * request. It is built from the request's own input and one example value per
 * output field, so it changes with the request. It is not a recording: the
 * values are examples, and of each field only `value` and `status` are shown,
 * and its `widgets` where the request asks for them.
 */

export type SampleField = {
  /** The name the field comes back under: its alias, or its own name. */
  name: string;
  example?: unknown;
  /** The field's display data, where the request asks for widgets. */
  widgets?: object;
};

/** Stands for what a sample leaves out. Printed as a `// ...` comment. */
const MORE = "\u0000more";

/** A value cut to what fits a page: the first keys, the first item. */
function shorten(value: unknown, depth = 0): unknown {
  if (Array.isArray(value)) {
    const first = value.slice(0, 1).map((item) => shorten(item, depth + 1));
    return value.length > 1 ? [...first, MORE] : first;
  }
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value);
    const keep = depth === 0 ? 4 : 2;
    return Object.fromEntries([
      ...entries
        .slice(0, keep)
        .map(([key, item]) => [key, shorten(item, depth + 1)]),
      ...(entries.length > keep ? [[MORE, 0]] : []),
    ]);
  }
  if (typeof value === "string" && value.length > 72) {
    return `${value.slice(0, 69)}...`;
  }
  return value;
}

const field = (value: unknown, widgets?: object) => ({
  value: shorten(value),
  status: "completed",
  ...(widgets && Object.keys(widgets).length > 0 && { widgets }),
});

/** The longest line a value is put on. A longer one is broken over lines. */
const LINE = 76;

const isScalar = (value: unknown) =>
  value === null || typeof value !== "object";

/** Small enough to read on one line: scalars, or a list of flat objects. */
const isFlat = (value: unknown): boolean =>
  Array.isArray(value)
    ? value.every((item) => item !== MORE && (isScalar(item) || isFlat(item)))
    : Object.entries(value as object).every(
        ([key, item]) => key !== MORE && isScalar(item),
      );

const onOneLine = (value: unknown): string => {
  if (isScalar(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(onOneLine).join(", ")}]`;
  const entries = Object.entries(value as object).map(
    ([key, item]) => `${JSON.stringify(key)}: ${onOneLine(item)}`,
  );
  return entries.length > 0 ? `{ ${entries.join(", ")} }` : "{}";
};

/**
 * JSON as a person would lay it out: a small value on one line, the rest one
 * member a line. `taken` is the width the line already holds.
 */
export function print(value: unknown, indent = "", taken = 0): string {
  if (isScalar(value)) return JSON.stringify(value);
  if (isFlat(value)) {
    const line = onOneLine(value);
    if (taken + line.length <= LINE) return line;
  }
  const inner = `${indent}  `;
  const members = Array.isArray(value)
    ? value.map((item) =>
        item === MORE ? "// ..." : print(item, inner, inner.length),
      )
    : Object.entries(value as object).map(([key, item]) => {
        if (key === MORE) return "// ...";
        const name = `${JSON.stringify(key)}: `;
        return name + print(item, inner, inner.length + name.length);
      });
  const [open, close] = Array.isArray(value) ? "[]" : "{}";
  const lines = members.map(
    // A comment takes no comma, and the last member none either.
    (member, index) =>
      inner +
      member +
      (member === "// ..." || index === members.length - 1 ? "" : ","),
  );
  return `${open}\n${lines.join("\n")}\n${indent}${close}`;
}

const fields = (outputs: SampleField[]) =>
  outputs
    .filter(({ example }) => example !== undefined)
    .map(({ name, example, widgets }) => [name, field(example, widgets)]);

const credits = (spent: number | null | undefined) =>
  spent ? { credits: { spent } } : {};

/** A completed pipes run: the input records, with the output fields added. */
export function pipeResponse({
  input,
  outputs,
  spent,
  widgets,
}: {
  input: Record<string, unknown>[];
  outputs: SampleField[];
  /** What the run cost. Left out where the page cannot say. */
  spent?: number | null;
  /** The input fields' display data by name, where the request asks for it. */
  widgets?: Record<string, object>;
}) {
  const [{ id = "1", ...given } = {}, ...rest] = input;
  return print({
    status: "completed",
    ...credits(spent),
    records: {
      [String(id)]: {
        id,
        fields: Object.fromEntries([
          ...Object.entries(given).map(([name, value]) => [
            name,
            field(value, widgets?.[name]),
          ]),
          ...fields(outputs),
        ]),
      },
      ...(rest.length > 0 ? { [MORE]: 0 } : {}),
    },
  });
}

/** A completed search: one of the rows it found. */
export function searchResponse({
  outputs,
  spent,
}: {
  outputs: SampleField[];
  spent?: number | null;
}) {
  return print({
    status: "completed",
    ...credits(spent),
    results: [Object.fromEntries(fields(outputs)), MORE],
  });
}
