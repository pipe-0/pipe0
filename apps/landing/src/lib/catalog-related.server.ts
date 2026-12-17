import type { CatalogFieldList } from "@/components/features/pipe-catalog/catalog-list-row";
import { getPipeStartingPrice } from "@/lib/pipes/get-pipe-starting-price";
import { getInputFieldsWithRequired } from "@/lib/pipes/input-fields-with-required";
import { getPipeProvidersInWaterfallOrder } from "@/lib/pipes/provider-order";
import {
  isUsageMeteredSearch,
  USAGE_METERED_LABEL,
} from "@/lib/pricing/usage-metered";
import {
  getDefaultOutputFields,
  getDefaultSearchOutputFields,
  getLoweestSearchCreditAmount,
  getPipeEntry,
  getSearchEntry,
  pipeCatalog,
  type PipeId,
  searchCatalog,
  type SearchId,
} from "@pipe0/base";

/*
 * The entries a catalog page points to at its foot: other current pipes (or
 * searches) that return the same fields or take the same ones. Without them a
 * catalog page is reached only from the catalog index, and a reader who lands
 * on one provider's pipe never sees the others that do the same job.
 */

const RELATED = 5;

/** What a related entry needs to draw as a catalog row, as on the index. */
export type RelatedEntry = {
  href: string;
  label: string;
  entryId: string;
  description: string;
  providers: string[];
  inputFields?: CatalogFieldList;
  outputFields: CatalogFieldList;
  credits: number;
  priceFrom?: boolean;
  priceLabel?: string;
  billableUnit?: string;
};

type Profile = {
  id: string;
  out: string[];
  in: string[];
  /** The words of the id: what it does, to what, through whom
   *  (`row`, `append`, `sheet`). Tools and actions often share no fields. */
  words: string[];
  group: string;
};

const words = (id: string) => id.replace(/@\d+$/, "").split(/[:-]/);

/**
 * A field most entries share (a name, a profile URL) says little about how
 * close two entries are; one only a few return (a mobile number) says a lot.
 * So a shared field counts by how rare it is.
 */
function rarity(profiles: Profile[], key: "out" | "in" | "words") {
  const count = new Map<string, number>();
  for (const profile of profiles) {
    for (const field of new Set(profile[key])) {
      count.set(field, (count.get(field) ?? 0) + 1);
    }
  }
  return (field: string) => 1 / (count.get(field) ?? 1);
}

function closest(current: Profile, profiles: Profile[]): string[] {
  const out = rarity(profiles, "out");
  const inp = rarity(profiles, "in");
  const word = rarity(profiles, "words");
  const score = (other: Profile) => {
    const sharedOut = other.out.filter((f) => current.out.includes(f));
    const sharedIn = other.in.filter((f) => current.in.includes(f));
    const sharedWords = other.words.filter((w) => current.words.includes(w));
    const fields =
      sharedOut.reduce((sum, f) => sum + out(f), 0) +
      0.5 * sharedIn.reduce((sum, f) => sum + inp(f), 0) +
      0.5 * sharedWords.reduce((sum, w) => sum + word(w), 0);
    // The category only breaks ties: an entry that shares nothing else with
    // this one is not related to it, and stays off the list.
    return fields && fields + (other.group === current.group ? 0.01 : 0);
  };
  return profiles
    .filter((other) => other.id !== current.id)
    .map((other) => ({ id: other.id, score: score(other) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, RELATED)
    .map(({ id }) => id);
}

function pipeProfile(pipeId: PipeId): Profile {
  const entry = getPipeEntry(pipeId);
  return {
    id: pipeId,
    out:
      entry.outputFieldMode === "static" ? getDefaultOutputFields(entry) : [],
    in:
      entry.inputFieldMode === "static"
        ? getInputFieldsWithRequired(entry.defaultInputRequirement).map(
            (field) => field.name,
          )
        : [],
    words: words(pipeId),
    group: entry.categories?.[0] ?? "",
  };
}

let pipeProfiles: Profile[] | undefined;

/** The current pipes closest to this one, most alike first. */
export function relatedPipes(pipeId: PipeId): RelatedEntry[] {
  pipeProfiles ??= (Object.keys(pipeCatalog) as PipeId[])
    .filter((id) => !getPipeEntry(id).lifecycle?.deprecatedOn)
    .map(pipeProfile);
  return closest(pipeProfile(pipeId), pipeProfiles).map((id) => {
    const entry = getPipeEntry(id as PipeId);
    const { credits, from } = getPipeStartingPrice(id as PipeId);
    return {
      href: entry.docPath,
      label: entry.label,
      entryId: id,
      description: entry.description,
      providers: getPipeProvidersInWaterfallOrder(id as PipeId),
      inputFields:
        entry.inputFieldMode === "static"
          ? getInputFieldsWithRequired(entry.defaultInputRequirement)
          : "dynamic",
      outputFields:
        entry.outputFieldMode === "static"
          ? getDefaultOutputFields(entry).map((name) => ({ name }))
          : "dynamic",
      credits,
      priceFrom: from,
    };
  });
}

function searchProfile(searchId: SearchId): Profile {
  const entry = getSearchEntry(searchId);
  return {
    id: searchId,
    out: getDefaultSearchOutputFields(searchId),
    in: [],
    words: words(searchId),
    group: entry.categories?.[0] ?? "",
  };
}

let searchProfiles: Profile[] | undefined;

/** The current searches closest to this one, most alike first. */
export function relatedSearches(searchId: SearchId): RelatedEntry[] {
  searchProfiles ??= (Object.keys(searchCatalog) as SearchId[])
    .filter((id) => !getSearchEntry(id).lifecycle?.deprecatedOn)
    .map(searchProfile);
  return closest(searchProfile(searchId), searchProfiles).map((id) => {
    const entry = getSearchEntry(id as SearchId);
    return {
      href: entry.docPath,
      label: entry.label,
      entryId: id,
      description: entry.description,
      providers: [entry.provider],
      outputFields: getDefaultSearchOutputFields(id as SearchId).map(
        (name) => ({ name }),
      ),
      credits: getLoweestSearchCreditAmount(entry),
      priceLabel: isUsageMeteredSearch(entry) ? USAGE_METERED_LABEL : undefined,
      billableUnit:
        entry.cost.mode === "per_result"
          ? "result"
          : entry.cost.mode === "per_search"
            ? "search"
            : "page",
    };
  });
}
