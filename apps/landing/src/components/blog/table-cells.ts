import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

/**
 * Reading the markdown table a part of a post is written around: the
 * blog's explainers (ToolTable, Matrix, Chart, Ways) and Where. Kept apart
 * from explainers.tsx, whose every export is an MDX component.
 */

export type Cells = { head: ReactNode[]; rows: ReactNode[][] };

const elementsOf = (node: ReactNode) =>
  Children.toArray(node).filter(isValidElement) as ReactElement<{
    children?: ReactNode;
  }>[];

/** The cells of the markdown table a part is written around. */
export function readTable(children: ReactNode): Cells {
  const table = elementsOf(children)[0];
  if (!table)
    throw new Error("A part of a post expects a markdown table inside it.");
  const [thead, tbody] = elementsOf(table.props.children);
  const cells = (row: (typeof thead)[]) =>
    row.map((tr) => elementsOf(tr.props.children).map((c) => c.props.children));
  return {
    head: cells(elementsOf(thead.props.children))[0],
    rows: tbody ? cells(elementsOf(tbody.props.children)) : [],
  };
}

/** A cell's words, whatever it is marked up with. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}
