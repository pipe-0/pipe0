/**
 * What a field holds, as far as the docs draw it: one small picture a kind,
 * in `public/media/docs/icons`.
 */
export type FieldKind =
  | "text"
  | "number"
  | "boolean"
  | "object"
  | "list"
  | "email"
  | "phone"
  | "globe"
  | "person"
  | "currency"
  | "date"
  | "time"
  | "wait";

/** What the kind adds to the field's type, where it adds something. */
const KIND_WORD: Partial<Record<FieldKind, string>> = {
  list: "list",
  email: "email address",
  phone: "phone number",
  globe: "web address",
  person: "profile URL",
  currency: "currency",
  date: "date",
  time: "date and time",
};

/** A field's type in words, as the picture beside its name shows it. */
export const typeWords = (type: string, kind: FieldKind) =>
  [type, KIND_WORD[kind]].filter(Boolean).join(", ");
