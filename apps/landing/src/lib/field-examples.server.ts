import { type FieldName, getField } from "@pipe0/base";

/*
 * One example value for every catalog field, for the sample result on a
 * catalog page.
 *
 * JSON fields carry their own example in the field catalog. Scalar fields do
 * not, so theirs come from here: the docs' running cast for the fields that
 * name a person or a company, and one value per format for the rest. The
 * place for these is the field catalog itself, beside `jsonMeta.exampleValue`.
 */

/**
 * The docs' running cast: Jane Doe at pipe0.com. Where a field repeats a value
 * of the field catalog's own example profile, it says what that profile says.
 */
const CAST: Record<string, unknown> = {
  name: "Jane Doe",
  first_name: "Jane",
  last_name: "Doe",
  email: "jane@pipe0.com",
  work_email: "jane@pipe0.com",
  personal_email: "jane.doe@gmail.com",
  mobile: "+14155550134",
  profile_url: "https://www.linkedin.com/in/janedoe/",
  developer_profile_url: "https://github.com/janedoe",
  job_title: "Senior Software Engineer",
  primary_job_title: "Senior Software Engineer",
  primary_seniority: "senior_ic",
  company_name: "pipe0",
  cleaned_company_name: "pipe0",
  company_domain: "pipe0.com",
  primary_company_domain: "techsolutions.com",
  domain: "pipe0.com",
  company_profile_url: "https://www.linkedin.com/company/pipe0",
  company_industry: "Software Development",
  company_region: "Europe",
  company_description:
    "pipe0 is a data enrichment API for people and company data.",
  headcount: "11-50",
  founded_year: "2024",
  estimated_revenue: "$1M-$10M",
  email_validation_status: "valid",
  zerobounce_validation_status: "valid",
  connection_degree: "via_friend",
  best_intro_name: "John Smith",
  http_response_status: 200,
  http_response_body: { ok: true },
  http_response_headers: { "content-type": "application/json" },
  slugified: "jane-doe",
};

const BY_FORMAT: Record<string, unknown> = {
  email: "jane@pipe0.com",
  domain: "pipe0.com",
  url: "https://pipe0.com",
  website_url: "https://pipe0.com",
  profile_url: "https://www.linkedin.com/in/janedoe/",
  json_list_string: ["a1b2c3d4"],
  phone: "+14155550134",
  datetime: "2026-01-15T09:30:00Z",
  date: "2026-01-15",
  int: 3,
  decimal: 0.92,
  percent: 12,
  currency: 2500000,
  markdown: "## Heading\n\nText in Markdown.",
  long_text: "A few sentences of text.",
};

const BY_TYPE: Record<string, string | number | boolean> = {
  boolean: true,
  number: 1,
  string: "text",
};

/** Undefined where nothing honest can be shown. The result then omits it. */
export function fieldExample(name: string): unknown {
  const field = getField(name as FieldName);
  if (!field) return undefined;
  if (field.jsonMeta?.exampleValue !== undefined) {
    return field.jsonMeta.exampleValue;
  }
  // A yield holds a step a person or a timer still has to finish.
  if (field.type === "yield") return undefined;
  if (name in CAST) return CAST[name];
  // Ids are opaque: what matters is that one comes back.
  if (name.endsWith("_id")) return "a1b2c3d4";
  return BY_FORMAT[field.format ?? ""] ?? BY_TYPE[field.type];
}

/**
 * An example input record, told with the running cast. The catalog's own
 * examples use a different person on every page, so a result built from them
 * would not match the page before or after it.
 */
export function castRecord<T extends Record<string, unknown>>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key,
      key in CAST && typeof value === typeof CAST[key] ? CAST[key] : value,
    ]),
  ) as T;
}
