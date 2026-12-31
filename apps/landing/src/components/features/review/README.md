# Writing a review

A review is one file: `src/content/reviews/<tool>/index.mdx`. Every word on
`/reviews/<tool>` is in it, once. The page layout
(`src/routes/_landing/reviews/$slug.tsx`) has no text. The reviews index, the
sitemap, the structured data and the `.md` version read the same file.

`treg/index.mdx` is the model. Read it before writing one.

## The frontmatter is the record

| Field | What it is |
| --- | --- |
| `title` | The review's name in search results. |
| `description` | The one summary, shown under the page title. Two to four short sentences. |
| `tool` | `name`, `url`, `logo`, `category`. |
| `verdict` | One sentence, 30 words at most. The card on the reviews index. |
| `relationship` | `competitor`, `supplier` or `neutral`. Picks the disclosure line. |
| `scores` | Four criteria, each a `score` and a `why` of about 15 words. |
| `bestFor`, `skipIf` | The two fit lists, printed under "A good fit if" and "Look elsewhere if". Three or four lines each. Every line is a clause that finishes the heading: "You need…", "Your agent…". |
| `pricing` | `asOf`, `source`, `startingAt`, `startingAtNote`, `startingAtPeriod`, `freePlan`. The index shows the price. |
| `faq` | Questions as people ask them. Each answer stands alone. |
| `sources`, `sourcesChecked` | The pages the facts come from, as `title` and `url`. |
| `art`, `closing`, `compare`, `disclosure` | Optional. |
| `authors`, `date`, `updated` | As before. |

The record has no lists of facts, pros, cons, plans or alternatives. All of
that is said in the body, once.

## The body is the page

```mdx
<Section title="How Surfe works.">

<Passage
  title="What is Surfe?"
  figure="Embedded"
  shows="What the figure shows, in a sentence or two, for readers who cannot see it."
>

Short paragraphs in plain words. **The key fact** is bold. A term we have
an explainer for is a [link](/blog/what-is-waterfall-enrichment).

</Passage>

</Section>
```

- `<Section title="…">` is a band with a heading. Titles end with a full
  stop: "How Surfe works.", "Data quality.", "Pricing.".
- `<Passage title="…" figure="…" shows="…">` is text on the left and a
  figure on the right. Optional: `dated="Tested in October 2026."` for facts
  that age, `seconds={6}` for the figure's running time, `data={{ … }}` for
  figures that draw numbers.
- `<Note title="…">` is a remark without a figure.
- A two-column markdown table inside a section is drawn as a list of
  findings: the point on the left, what we found on the right. Use it for
  prices, compliance facts and alternatives.
- `<ListBenchmark chart="…" />` and `<TechBenchmark />` still work inside a
  section.
- Keep the editorial fact base in an MDX comment at the top of the body.
  Run ids and method notes live there, not on the page.

A note is for what cannot be drawn or counted: how the tool relates to
us, what an agent can do with it, how a test was run. Anything with
numbers in it is a passage with a chart (`Share`, `Bars`), and the
company's story is a passage with the founders' pictures (`People`).

Every note gets a small glossy object over its title. The layout picks it
from the title ("… for developers and agents" gets the plug, "… and pipe0"
the two pieces that fit, "What we tested" the lens, prices the coin). Name
one with `art="shield"` when the title does not say: `pipe0`, `agent`,
`test`, `company`, `team`, `shield`, `watch`, `phone`, `coin`, `switch`,
`tiles`, `drum`, `cards`, `gem`.

Notes lay themselves out. Notes that follow one another stand side by side
as cells: three to a row, two when there are two or four. A note by itself
is set like a table row, its object and title in the left column and its
text in the right. So write a section's notes one after another at its end,
and keep each to two or three short paragraphs.

The summary (`description`) starts with the tool's name. The page links
that name to the tool's site.

## The figures

Principles, no `data`:

| Name | It shows |
| --- | --- |
| `OneSource` | One provider's dataset as a circle in the square of everyone you look for. Who is inside is found. |
| `Tradeoff` | One provider against a waterfall of three: back sooner with six of ten found, or later with nine. |
| `Embedded` | An embedded waterfall as a closed box. It locates the person, picks one of its hidden chains, returns an answer. |
| `Index` | Scattered web pages filed into a search index; a question picks out the matches. |
| `Query` | A dataset and a question with two conditions; the records in both bands are the answer. |
| `Columns` | A table filled a column at a time. |
| `Detect` | A web page read top to bottom; the tools found in it are listed beside it. |
| `Clean` | A list of ten addresses before a send: three that would bounce are taken out, one that cannot be confirmed stays marked open, six are confirmed. |
| `Checks` | Three addresses through syntax, domain and mailbox checks: one valid, one invalid, one on a catch-all domain that nobody can confirm. |
| `Reputation` | An unknown and a trusted IP address each ask a mail server about a real and a made-up mailbox. The unknown one is turned away twice, the trusted one gets both answers. |
| `Agreement` | Five providers answer for one person: four return the same address and a bracket joins them, the fifth differs. The address is an invented example. |
| `Upkeep` | Two lanes of records. A scraper's lane cracks when the page changes and stays empty until another scraper routes around it; a managed provider's lane keeps flowing. |
| `Scrape` | A LinkedIn profile page read by a scan line into a record: name, headline, job title, employer. The employer's domain is not on the page and stays empty; with `data={{ joined: true }}` a stack of company records joins it in. |
| `Roundtrip` | A new CRM contact goes to the providers and comes back with email and mobile filled, then goes on to a sequence. |
| `OneLever` | As volume grows, an email's price collapses and an AI prompt's stays flat. One credit pays for both: its price moves down (AI at a loss), up (emails too expensive), and rests in between. |
| `Unversioned` | Three tables on one enrichment. Without versions, a change blanks all three. With versions, v2 appears next to v1 and one table moves over. |
| `Toll` | Two prices as two squares, true to scale: $185 for 15,000 Actions on Clay, half a cent for as many requests on Cloudflare. |
| `Apart` | The columns with logic slide out of a table and become a flow. A flat list is left, and its records go through one at a time. |
| `Keyword` | A news search for "Clay" returns eight articles with the word in them. Looking up the company strikes out two about something else, keeping articles about it strikes out two that name it in passing, and three copies of one story stack into one. Two are left. |
| `Hub` | A CRM, data providers, a warehouse and a sequencer stand apart. An orchestrator appears between them and is wired to each; records then move through it into the CRM and on to the sequencer. |
| `Sync` | Four users in the product and the same four in the CRM. When a user's use of the product grows, the change travels across and the CRM row grows to match; the biggest change also goes on to outreach. |
| `GoldenList` | Six signups. Work addresses show their company at once; a lookup finds the company behind the two personal ones. Sorted by company, three users work at the same one. Companies are shapes. |
| `PushPull` | A rep walks to the research twice and brings back someone to contact. Then two signals arrive from a feed by themselves and fill the rest of the day. |
| `Answered` | Six leads arrive; each one's wait grows until a rep answers it. Four are answered inside the hour. Two reach the hour, are marked, and are answered right after. |

Measurements, with `data`:

| Name | `data` | It draws |
| --- | --- | --- |
| `Share` | `{{ parts: [{ label: "Work emails found", hit: 79, of: 120 }] }}`, one or two parts | Cells out of a hundred, one per percent. |
| `Bars` | `{{ unit: " s", rows: [{ label: "Wiza", value: 1.2, tone: "tool" }, { label: "pipe0 waterfall", value: 6.8, tone: "pipe0" }] }}`, two to four rows; `tone` is `tool`, `pipe0` or left out | Bars on one scale, the value at each end. |
| `Resolved` | `{{ total: 120, cols: 12, steps: [{ label: "Wiza finds 79", adds: 79 }, { label: "3 more add 22", adds: 22 }], found: "101 of 120 found" }}`, one to four steps; left out, it draws the reverse-lookup waterfall | A block of cells, one per lookup, filled step by step with a label for each step and the total under a rule. |

People, with `data`:

| Name | `data` | It draws |
| --- | --- | --- |
| `People` | `{{ credit: "Photos: Apollo", people: [{ name: "Tim Zheng", role: "Co-founder, chairman", photo: "/media/reviews/people/apollo-tim-zheng.webp" }] }}`, one to three people | A round photograph of each founder, printed in grey, with name and role. Stands beside the passage that tells the company's story. A person without `photo` gets initials. |

Photographs are square webp files under `public/media/reviews/people/`,
named `<review>-<first>-<last>.webp`, taken from the company's own pages
(about page, press kit, press release) where the photo stands next to the
person's name. Where each came from is noted in the review's fact base.

A figure only one review needs is drawn for it and added to `figures` in
the layout file (Treg's are in `treg-figures.tsx`).

## Pictures in the line

A small picture can stand in the text, before the word it shows. Write its
name between colons:

```mdx
17 of 22 had a :square-icon: square icon, the kind you put next to a
company name. For the rest you get the :wide-logo: wide logo with the name
in it.
```

| Name | It shows |
| --- | --- |
| `square-icon` | A company's square icon: a tile with one letter. |
| `wide-logo` | A company's wide logo: the same tile, wide, with the whole name. |

Where it works:

- In the text of a passage or a note, in a list, in a table cell, in bold
  and in a link.
- In the `title` of a section, a passage or a note. The picture takes the
  size of the text it stands in.
- In the text of a blog post.
- Not in the frontmatter (the summary, the questions, the fit lists), and
  not in a markdown heading (`## …`). The build stops on the second.

How to use one:

- Use it where a reader may not be able to picture the word, or where two
  things differ in a way that is easier to see than to say. A picture that
  only decorates is left out.
- Two in a passage at most.
- Put it before its word: "a :square-icon: square icon". The two stay on
  one line.
- The picture never stands for a word. The sentence reads the same without
  it: the .md version leaves it out, and a screen reader skips it.
- A name that is not in the list stops the page with an error that says
  which.

The list is `inlinePictures` in `src/lib/inline.ts`. A new picture is a
webp file, 96 pixels high, in `public/media/inline/` and one line in that
list. How the pictures are made, and what one has to be to read at 20
pixels, is in `assets/illustrations/inline_fal.md`.

## The writing

- Short sentences in plain words. One idea a sentence. Where a comma joins
  two sentences, make it two.
- Explain a term where it first appears: waterfall, proxy, catch-all.
- State the point and stop. No walk-through once the point is made, no
  sentence that only sets up or winds down.
- At most two bold facts in a passage.
- Only numbers a buyer can use. Never report that we found nothing.
- Credit the tool first. Say what it is best at before what it lacks.
- Link a term to our explainer once per page, at its first mention.
- Evidence for data quality comes in this order: our own benchmark runs,
  then outside tests with a stated method (named, dated, linked, with what
  the publisher sells), then nothing. A vendor's own claim about its
  accuracy, the size of its dataset, how fresh it is or how many customers
  it has is not a fact for the page. Leave it out.
- State plain first-party facts plainly: who founded it and when, where it
  is based, what the product does, which countries its data covers, its
  prices, its certificates. "Blitz was founded by Antoine Blitz", not
  "Blitz names Antoine Blitz as its founder". No "X says", "its site
  describes", "according to its docs" around a fact like that. The one
  thing never taken from a vendor is its own performance number.
- Do not repeat the vendor's site. No endpoint or MCP server URLs, no lists
  of clients, SDK languages or integrations, no table of rate limits. Keep
  the one limit or price that decides whether the tool fits.
- The company gets one short passage: who started it, when, one turn in its
  history, where it stands. Beside it, the founders (`People`).
- Our test numbers come from the benchmark runs. Copy them exactly.
- A sentence about a test says what we asked for, then what came back, in
  the words of the search: "We asked for law firms in Austria. None of the
  ten results was a law firm. It returned large Austrian companies instead:
  Red Bull, the construction group STRABAG, the oil company OMV." Never a
  result without its question, and never a word from the benchmark's own
  tables (fit, match, miss, neighbouring). The blog skill has the bad and
  good pairs (`.claude/skills/writing-blog-posts`, section 0c).
- The accuracy verdict is one plain sentence: "X's data accuracy is above
  average", "average" or "below average".
