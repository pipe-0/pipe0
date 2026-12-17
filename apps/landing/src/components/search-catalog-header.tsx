import { Link } from "@tanstack/react-router";
import { CatalogDeprecationAlert } from "@/components/catalog-deprecation-alert";
import { CatalogNoticeAlert } from "@/components/catalog-notice-alert";
import { PayloadDocumenation } from "@/components/config-documentation";
import { HeaderVideoSection } from "@/components/features/docs/header-video-section";
import { SearchFormPreview } from "@/components/features/docs/search-form-preview";
import { EntryHeader } from "@/components/features/pipe-catalog/entry-header";
import { OutputFields } from "@/components/features/pipe-catalog/field-list";
import { ProviderTable } from "@/components/features/pipe-catalog/provider-table";
import { RelatedEntries } from "@/components/features/pipe-catalog/related-entries";
import { RequestSettings } from "@/components/features/pipe-catalog/request-settings";
import { Playground } from "@/components/features/pipe-catalog/playground";
import {
  Reference,
  ReferenceItem,
  Section,
} from "@/components/features/pipe-catalog/section";
import { usePlayground } from "@/components/features/pipe-catalog/use-playground";
import { TextLink } from "@/components/text-link";
import { billingRule } from "@/lib/billing";
import type { CodeExample } from "@/lib/request-snippets";
import type { SearchEntryData } from "@/lib/catalog-entry.server";
import { docLink } from "@/lib/doc-link";
import { searchPlaygroundEntry } from "@/lib/playground";
import { docsLinkPaths } from "@pipe0/doc-links";
import { useMemo } from "react";

/** Stands in for a list of output fields where a search has none fixed. */
function outputLead(mode: SearchEntryData["outputFieldMode"]) {
  if (mode === "config") {
    return (
      <>
        This search&apos;s columns come from its own config, not from the
        catalog: every <code>{'{% output name, type: "string" %}'}</code> tag
        you declare in the prompt becomes one column on every row returned.
        See the config reference below for the tag syntax.
      </>
    );
  }
  if (mode === "dynamic") {
    return (
      <>
        This search&apos;s output columns are determined at run time and
        depend on the data source. Enable{" "}
        <Link
          to="/docs/$" params={{ _splat: "search/request-payload" }} hash="configfield_definitionsenabled"
          className="text-primary underline"
        >
          <code>config.field_definitions.enabled</code>
        </Link>{" "}
        to receive the columns alongside your results in the response{" "}
        <Link
          to="/docs/$" params={{ _splat: "search/response-object" }} hash="field_definitions"
          className="text-primary underline"
        >
          <code>field_definitions</code>
        </Link>
        .
      </>
    );
  }
}

export function SearchCatalogHeader({
  entry,
  codeExamples,
}: {
  entry: SearchEntryData;
  codeExamples: CodeExample[];
}) {
  const { formConfig, video, deprecatedOn, defaultPayload, outputs } = entry;
  const listsOutputs = outputs.enabled.length + outputs.optional.length > 0;

  const play = usePlayground({
    start: entry.playground,
    examples: codeExamples,
    entry: useMemo(() => searchPlaygroundEntry(entry), [entry]),
  });

  return (
    <div className="@container flex flex-col gap-10">
      <div className="space-y-5">
        <EntryHeader
          id={entry.id}
          idLabel="Copy search id"
          label={entry.label}
          description={entry.description}
          provider={entry.provider}
          providerCount={1}
          kind="Search"
          deprecated={!!deprecatedOn}
          versions={entry.versions}
        />

        <CatalogNoticeAlert notice={entry.notice} />

        {deprecatedOn && (
          <CatalogDeprecationAlert
            kind="search"
            deprecatedOn={deprecatedOn}
            successor={entry.successor}
          />
        )}
      </div>

      <Playground
        play={play}
        response={listsOutputs ? play.response : null}
      >
        <Section
          icon="providers"
          label="Provider"
          aside={<TextLink {...docLink("searchBilling")}>Search billing</TextLink>}
          lead={billingRule([entry.providerRow])}
        >
          <ProviderTable rows={[entry.providerRow]} />
        </Section>

        {entry.operations.length > 0 && (
          <Section
            icon="providers"
            label="Billing"
            lead="Every operation this search can bill while it runs. Model token rates are charged per 100-token block. The rest are charged per call."
          >
            <ProviderTable rows={entry.operations} />
          </Section>
        )}

        <Section
          icon="output"
          label="Output fields"
          lead={outputLead(entry.outputFieldMode)}
        >
          {listsOutputs && <OutputFields {...outputs} lever={play.outputs} />}
        </Section>

        <RequestSettings play={play} />
      </Playground>

      <Reference>
        {formConfig && (
          <ReferenceItem value="config-reference" label="Config reference">
            <PayloadDocumenation
              formConfig={formConfig}
              vocabulary={entry.vocabulary}
              examplePayload={entry.examplePayload}
            />
          </ReferenceItem>
        )}

        <ReferenceItem value="form-ui" label="Form UI" hint="Beta">
          <SearchFormPreview
            searchId={entry.id}
            searchLabel={entry.label}
            defaultValues={defaultPayload}
            docsHref={docsLinkPaths.elementsReact}
          />
        </ReferenceItem>

        {video && (
          <ReferenceItem value="walkthrough" label="Walkthrough" hint="2 min">
            <HeaderVideoSection videoUrl={video} />
          </ReferenceItem>
        )}
      </Reference>

      <RelatedEntries label="Related searches" entries={entry.related} />
    </div>
  );
}
