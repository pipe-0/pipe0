/**
 * What kind of page an address is, read from the address alone: the folder
 * it sits in ("/blog/…", "/integrations/…") or the words of its last part
 * ("…-vs-…", "…-alternatives", "how-to-…"). Sites name their sections in
 * much the same words, so a few dozen rules sort most of a site; a section
 * no rule knows is shown under its own folder name (analyze.ts).
 *
 * The rules run in order and the first that fits wins, so the narrow ones
 * come first: a blog post called "clay-vs-apollo" is a comparison, a page
 * under /blog/tag/ is an archive. A new kind of page is one entry here.
 */

export type Category = {
  id: string;
  /** As the page shows it: plain, sentence case, plural. */
  name: string;
  /** Folder names that mark it, anywhere in the path. */
  dirs?: string[];
  /** Only near the top: a folder this short is a page of the company's own
   *  ("/about", "/legal/terms"), deeper it is usually something else. */
  shallow?: boolean;
  /** Fits the last part of the path. */
  slug?: RegExp;
};

export const categories: Category[] = [
  {
    id: "comparisons",
    name: "Comparison pages",
    dirs: ["vs", "versus", "compare", "comparison", "comparisons", "compared"],
    slug: /(^|-)(vs|versus)(-|$)/,
  },
  {
    id: "alternatives",
    name: "Alternatives pages",
    dirs: ["alternative", "alternatives", "competitors", "competitor"],
    slug: /(^|-)alternatives?(-|$)/,
  },
  { id: "lists", name: "Best-of lists", slug: /^(best|top)-(?!practices?\b)/ },
  {
    id: "reviews",
    name: "Reviews",
    dirs: ["review", "reviews"],
    slug: /^[a-z\d]+(-[a-z\d]+)?-reviews$/,
  },
  {
    id: "pricing",
    name: "Pricing",
    dirs: ["pricing", "plans", "price", "prices"],
    shallow: true,
  },
  {
    id: "integrations",
    name: "Integrations",
    dirs: [
      "integration", "integrations", "apps", "app-directory", "marketplace",
      "connectors", "connector", "plugins", "plugin", "extensions", "addons",
      "add-ons",
    ],
  },
  { id: "templates", name: "Templates", dirs: ["template", "templates"] },
  {
    id: "tools",
    name: "Free tools",
    dirs: [
      "tools", "tool", "free-tools", "calculators", "calculator", "generators",
      "generator", "checkers", "checker", "graders",
    ],
    slug: /-(generator|calculator|checker|grader|analyzer|converter|tester)$/,
  },
  {
    id: "use-cases",
    name: "Use cases",
    dirs: ["use-case", "use-cases", "usecase", "usecases", "solution", "solutions"],
  },
  {
    id: "industries",
    name: "Industries",
    dirs: ["industry", "industries", "vertical", "verticals", "sector", "sectors"],
  },
  {
    id: "roles",
    name: "Teams and roles",
    dirs: ["teams", "roles", "role", "departments", "department", "for", "personas"],
  },
  {
    id: "customers",
    name: "Customer stories",
    dirs: [
      "customers", "customer", "case-studies", "case-study", "casestudies",
      "success-stories", "customer-stories", "stories", "testimonials",
      "clients", "wall-of-love",
    ],
  },
  {
    id: "features",
    name: "Features",
    dirs: [
      "features", "feature", "product", "platform", "capabilities",
      "capability", "modules", "how-it-works", "tour",
    ],
  },
  {
    id: "products",
    name: "Products",
    dirs: ["products", "p", "item", "items"],
  },
  {
    id: "collections",
    name: "Shop categories",
    dirs: ["collections", "collection", "c", "shop", "store", "catalog", "catalogue"],
  },
  {
    id: "demo",
    name: "Demo and sign-up",
    dirs: [
      "demo", "get-started", "signup", "sign-up", "register", "trial",
      "free-trial", "start", "contact-sales", "book-a-demo", "request-demo",
      "get-a-demo", "talk-to-sales",
    ],
    shallow: true,
  },
  {
    id: "security",
    name: "Security and trust",
    dirs: [
      "security", "trust", "trust-center", "compliance", "gdpr", "soc2",
      "soc-2", "hipaa",
    ],
  },
  {
    id: "partners",
    name: "Partners",
    dirs: [
      "partners", "partner", "affiliates", "affiliate", "resellers", "agencies",
      "agency", "experts", "referral",
    ],
  },
  {
    id: "docs",
    name: "Docs and help",
    dirs: [
      "docs", "doc", "documentation", "help", "help-center", "helpcenter", "hc",
      "support", "kb", "knowledge", "knowledge-base", "knowledgebase", "faq",
      "faqs", "manual",
    ],
  },
  {
    id: "developers",
    name: "Developer pages",
    dirs: [
      "api", "apis", "developers", "developer", "dev", "sdk", "sdks",
      "api-reference", "graphql",
    ],
  },
  {
    id: "changelog",
    name: "Changelog",
    dirs: [
      "changelog", "change-log", "release-notes", "releases", "whats-new",
      "product-updates", "updates", "roadmap",
    ],
  },
  {
    id: "courses",
    name: "Courses",
    dirs: [
      "academy", "courses", "course", "university", "certification",
      "certifications", "training", "school", "lessons", "lesson",
    ],
  },
  {
    id: "events",
    name: "Webinars and events",
    dirs: [
      "webinars", "webinar", "events", "event", "conferences", "conference",
      "summit", "meetups", "livestreams", "livestream", "workshops", "workshop",
      "on-demand",
    ],
  },
  {
    id: "podcasts",
    name: "Podcasts",
    dirs: ["podcast", "podcasts", "episodes", "episode", "shows"],
  },
  { id: "videos", name: "Videos", dirs: ["videos", "video", "watch", "tv"] },
  {
    id: "reports",
    name: "Ebooks and reports",
    dirs: [
      "ebooks", "ebook", "e-books", "whitepapers", "whitepaper",
      "white-papers", "reports", "report", "research",
    ],
    slug: /^state-of-/,
  },
  {
    id: "data",
    name: "Data and benchmarks",
    dirs: ["benchmarks", "benchmark", "data", "statistics", "stats", "surveys"],
  },
  {
    id: "glossary",
    name: "Glossary",
    dirs: [
      "glossary", "definitions", "definition", "dictionary", "wiki", "what-is",
      "encyclopedia", "lexicon", "concepts",
    ],
    slug: /^what-(is|are)-/,
  },
  {
    id: "guides",
    name: "Guides",
    dirs: [
      "guides", "guide", "how-to", "howto", "tutorials", "tutorial",
      "playbooks", "playbook", "learn", "learning", "handbook", "explainers",
      "recipes", "cookbook",
    ],
    slug: /^how-to-/,
  },
  {
    id: "archives",
    name: "Tags and archives",
    dirs: [
      "tag", "tags", "topic", "topics", "category", "categories", "blog-tag",
      "blog-category", "label", "labels", "archive", "archives", "page",
    ],
  },
  {
    id: "authors",
    name: "Author pages",
    dirs: ["author", "authors", "writers", "contributors"],
  },
  {
    id: "news",
    name: "News and press",
    dirs: [
      "news", "newsroom", "press", "press-releases", "press-release",
      "announcements", "in-the-news",
    ],
  },
  { id: "newsletters", name: "Newsletters", dirs: ["newsletter", "newsletters", "digest"] },
  {
    id: "community",
    name: "Community",
    dirs: [
      "community", "forum", "forums", "discussions", "discussion", "questions",
      "answers", "groups", "discuss",
    ],
  },
  {
    id: "blog",
    name: "Blog posts",
    dirs: [
      "blog", "blogs", "posts", "post", "articles", "article", "insights",
      "magazine", "journal", "editorial", "perspectives", "ideas", "writing",
    ],
  },
  {
    id: "resources",
    name: "Resources",
    dirs: ["resources", "resource", "library", "hub", "content"],
  },
  {
    id: "careers",
    name: "Careers and jobs",
    dirs: [
      "careers", "career", "jobs", "job", "join", "join-us", "hiring",
      "open-positions", "positions", "vacancies", "openings", "work-with-us",
    ],
  },
  {
    id: "about",
    name: "About the company",
    dirs: [
      "about", "about-us", "company", "team", "leadership", "mission",
      "our-story", "manifesto", "values", "culture", "founders",
    ],
    shallow: true,
  },
  {
    id: "contact",
    name: "Contact",
    dirs: ["contact", "contact-us", "get-in-touch", "talk-to-us"],
    shallow: true,
  },
  {
    id: "legal",
    name: "Legal",
    dirs: [
      "legal", "privacy", "privacy-policy", "terms", "terms-of-service", "tos",
      "terms-and-conditions", "cookies", "cookie-policy", "imprint",
      "impressum", "dpa", "subprocessors", "sub-processors", "policies",
      "acceptable-use", "eula",
    ],
  },
  {
    id: "investors",
    name: "Investors",
    dirs: ["investors", "investor", "investor-relations", "ir", "shareholders"],
  },
  {
    id: "brand",
    name: "Brand and media kit",
    dirs: ["brand", "brand-assets", "press-kit", "media-kit", "logos", "brand-guidelines"],
  },
  {
    id: "locations",
    name: "Locations",
    dirs: ["locations", "location", "offices", "office", "cities", "city", "near-me", "areas"],
    slug: /-near-me$/,
  },
  {
    id: "landing",
    name: "Landing pages",
    dirs: [
      "lp", "lps", "landing", "landing-pages", "go", "campaign", "campaigns",
      "offer", "offers", "promo", "promotions", "cms-landing-pages", "ads",
    ],
  },
  {
    id: "downloads",
    name: "Downloads",
    dirs: ["download", "downloads", "install", "desktop", "mobile"],
  },
  {
    id: "directory",
    name: "Directory and profiles",
    dirs: ["companies", "people", "profiles", "profile", "directory", "members", "users", "person"],
  },
  {
    id: "utility",
    name: "Account and search",
    dirs: [
      "login", "log-in", "signin", "sign-in", "account", "my-account", "cart",
      "checkout", "search", "wishlist", "auth", "password-reset",
    ],
  },
  { id: "status", name: "Status", dirs: ["status", "uptime", "incidents"], shallow: true },
];

export const homeCategory = "home";
export const otherCategory = "other";

/** The languages sites put first in a path: /de/, /fr-fr/, /pt-br/. */
const LANGUAGES = new Set(
  (
    "en de fr es it pt nl sv da no nb nn fi pl cs sk hu ro bg el tr ru uk ja ko zh ar he " +
    "hi id ms th vi ca hr sr sl et lv lt fa bn ta tl is ga"
  ).split(" "),
);

/** The language a path is in, when its first folder names one: "de", "pt-br". */
export function localeOf(path: string) {
  const first = path.split("/")[1]?.toLowerCase();
  const m = first && /^([a-z]{2})(?:[-_]([a-z]{2}|\d{3}|hans|hant|latn))?$/.exec(first);
  if (!m || !LANGUAGES.has(m[1])) return;
  return m[2] ? `${m[1]}-${m[2]}` : m[1];
}

/** A path's folders, without its language, its file ending and case. */
export function partsOf(path: string) {
  const parts = path
    .split(/[?#]/)[0]
    .toLowerCase()
    .split("/")
    .filter(Boolean);
  if (parts.length && localeOf(`/${parts[0]}`)) parts.shift();
  if (parts.length) parts[parts.length - 1] = parts.at(-1)!.replace(/\.(html?|php|aspx?)$/, "");
  return parts;
}

const dirSets = new Map(categories.map((c) => [c.id, new Set(c.dirs ?? [])]));

/** The id of the first category that fits a path, `home` or `other`. */
export function categoryOf(parts: string[]) {
  if (!parts.length) return homeCategory;
  const last = parts.at(-1)!;
  for (const category of categories) {
    if (category.slug?.test(last)) return category.id;
    const dirs = dirSets.get(category.id)!;
    if (!dirs.size) continue;
    if (category.shallow) {
      if (parts.length <= 2 && dirs.has(parts[0])) return category.id;
      continue;
    }
    // A folder anywhere, or the first part on its own ("/pricing").
    for (let i = 0; i < parts.length; i++) {
      if (dirs.has(parts[i]) && (i === 0 || i < parts.length - 1)) return category.id;
    }
  }
  return otherCategory;
}

/** Words in a comparison's address that are not a product's name. */
const filler = new Set(
  (
    "best top free open source the and for to of with cheaper cheap alternative alternatives " +
    "vs versus compare comparison comparisons review reviews pricing tools tool software apps " +
    "platforms options competitors competitor thankyou thanks"
  ).split(" "),
);

/** Words that are a topic, not a product, when they stand alone. */
const topics = new Set(
  (
    "data enrichment enhancement find growth enterprise sales marketing crm email b2b ai seo " +
    "leads lead contact contacts outbound inbound automation analytics content service"
  ).split(" "),
);

/** Folders whose pages each set the site against something. */
const versusDirs = /^(vs|versus|compare|compared|comparison|comparisons|alternatives?|competitors?)$/;

const plain = (text: string) => text.toLowerCase().replace(/[^a-z\d]/g, "");

/** Domain endings that are part of a product's name: "hunter-io" is Hunter.io. */
const endings = new Set(["ai", "io", "co", "app", "so", "hq", "dev", "com"]);

/** A product's name from the words of an address: "hunter-io" is
 *  Hunter.io, "d-b-hoovers" is DB Hoovers. */
function titled(words: string[]) {
  const out: string[] = [];
  for (const word of words) {
    const last = out.at(-1);
    if (word.length === 1 && last && /^[A-Z]+$/.test(last)) out[out.length - 1] = last + word.toUpperCase();
    else if (word.length === 1) out.push(word.toUpperCase());
    else out.push(/^\d/.test(word) ? word : word[0].toUpperCase() + word.slice(1));
  }
  if (out.length > 1 && endings.has(words.at(-1)!)) {
    const end = out.pop()!.toLowerCase();
    out[out.length - 1] += `.${end}`;
  }
  return out.join(" ");
}

/** A folder or a page's last part in words: "release-notes-hub" is
 *  "Release notes hub". */
export function wordsOf(slug: string) {
  let text = slug;
  try {
    text = decodeURIComponent(slug);
  } catch {}
  text = text.replace(/\.(html?|php|aspx?)$/i, "").replace(/[-_+]+/g, " ").trim();
  return text ? text[0].toUpperCase() + text.slice(1) : slug;
}

/**
 * The products a site sets itself against, read from the addresses of its
 * comparison and alternatives pages: "/vs/hubspot", "/compare/a-vs-b",
 * "/blog/best-clay-alternatives", "/alternatives-to-apollo". An "a-vs-b"
 * outside such a folder counts only with the site's own name on one side:
 * a blog post on "data-enhancement-vs-data-enrichment" names no rival. The
 * site's own name is left out. Most named first.
 */
export function rivalsOf(pages: { parts: string[]; url: string }[], brand: string) {
  const own = plain(brand);
  const counts = new Map<string, { name: string; count: number; url: string }>();
  for (const { parts, url } of pages) {
    const slug = parts.at(-1)?.replace(/-(19|20)\d\d$/, "");
    if (!slug) continue;
    const inDir = parts.slice(0, -1).some((part) => versusDirs.test(part));
    let names: string[] = [];
    let m: RegExpExecArray | null;
    if (/(^|-)(vs|versus)(-|$)/.test(slug)) {
      names = slug.split(/(?:^|-)(?:vs|versus)(?:-|$)/);
      if (!inDir && !names.some((name) => plain(name) === own)) continue;
    } else if ((m = /^(?:.*-)?alternatives?-(?:to|for)-(.+)$/.exec(slug))) names = [m[1]];
    else if ((m = /^(?:(?:the-)?(?:best|top)-(?:\d+-)?)?(.+?)-alternatives?(?:-.*)?$/.exec(slug))) {
      names = [m[1]];
    } else if (versusDirs.test(parts.at(-2) ?? "")) names = [slug];
    for (const name of names) {
      const words = name.split("-").filter((w) => w && !filler.has(w));
      const key = plain(words.join(""));
      if (words.some((w) => plain(w) === own)) continue;
      if (!key || key === own || /^\d+$/.test(key) || words.length > 3 || key.length > 24) continue;
      if (words.length === 1 && topics.has(key)) continue;
      const seen = counts.get(key);
      if (seen) seen.count++;
      else counts.set(key, { name: titled(words), count: 1, url });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** What a site is built with, when its sitemaps' names give it away. */
export function platformOf(sitemaps: string[]) {
  const names = sitemaps.join(" ");
  if (/\/wp-sitemap|\/(post|page|category|post_tag|author)-sitemap\d*\.xml/.test(names)) {
    return "WordPress";
  }
  if (/\/sitemap_(products|pages|collections|blogs)_\d+\.xml/.test(names)) return "Shopify";
  if (/\/(pages|blog-posts|blog-categories|store-products)-sitemap\.xml/.test(names)) return "Wix";
  return undefined;
}
