import type { Requirement } from "@pipe0/base";

// Walks the requirement tree to flatten input fields and mark which are required.
// Required = reachable through "all"/"field" only. "any" branches are at-least-one,
// "optional" branches are not required. Dedupes by name (required wins).
export function getInputFieldsWithRequired(
  req: Requirement | null | undefined,
): { name: string; required: boolean }[] {
  if (!req) return [];
  const map = new Map<string, boolean>();
  function walk(node: Requirement, parentRequired: boolean) {
    switch (node.kind) {
      case "field": {
        const n = node.field.resolvedName;
        map.set(n, (map.get(n) ?? false) || parentRequired);
        break;
      }
      case "all":
        node.of.forEach((c) => walk(c, parentRequired));
        break;
      case "any":
        node.of.forEach((c) => walk(c, false));
        break;
      case "optional": {
        const n = node.field.resolvedName;
        if (!map.has(n)) map.set(n, false);
        break;
      }
    }
  }
  walk(req, true);
  return Array.from(map, ([name, required]) => ({ name, required }));
}
