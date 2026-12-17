import AppLink from "@/components/app-link";
import { CatalogDeprecationAlert } from "@/components/catalog-deprecation-alert";
import { CatalogNoticeAlert } from "@/components/catalog-notice-alert";
import { PayloadDocumenation } from "@/components/config-documentation";
import { HeaderVideoSection } from "@/components/features/docs/header-video-section";
import { PipeFormPreview } from "@/components/features/docs/pipe-form-preview";
import { CategoryBadge } from "@/components/features/pipe-catalog/category-badge";
import { EntryHeader } from "@/components/features/pipe-catalog/entry-header";
import {
  InputFields,
  OutputFields,
} from "@/components/features/pipe-catalog/field-list";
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
import type { PipeEntryData } from "@/lib/catalog-entry.server";
import { docLink } from "@/lib/doc-link";
import { isOrdered, pipePlaygroundEntry } from "@/lib/playground";
import type { CodeExample } from "@/lib/request-snippets";
import { docsLinkPaths } from "@pipe0/doc-links";
import { useMemo } from "react";

/** Stands in for a list of fields where the pipe's config names them. */
const configuredByYou = (kind: "input" | "output") => (
  <>
    This pipe&apos;s {kind} fields{" "}
    <AppLink linkType="fieldModeConfig">can be configured by you</AppLink>.
  </>
);

export function PipeCatalogHeader({
  entry,
  codeExamples,
}: {
  entry: PipeEntryData;
  codeExamples: CodeExample[];
}) {
  const { formConfig, inputs, outputs, operations, video } = entry;
  const ordered = isOrdered(operations);
  const billing = billingRule(operations, ordered);

  const play = usePlayground({
    start: entry.playground,
    examples: codeExamples,
    entry: useMemo(() => pipePlaygroundEntry(entry), [entry]),
  });

  return (
    <div className="@container flex flex-col gap-10">
      <div className="space-y-5">
        <EntryHeader
          id={entry.id}
          idLabel="Copy pipe id"
          label={entry.label}
          description={entry.description}
          provider={entry.provider}
          providerCount={entry.providerCount}
          kind={entry.category && <CategoryBadge category={entry.category} />}
          deprecated={!!entry.deprecatedOn}
          versions={entry.versions}
        />

        <CatalogNoticeAlert notice={entry.notice} />

        {entry.deprecatedOn && (
          <CatalogDeprecationAlert
            kind="pipe"
            deprecatedOn={entry.deprecatedOn}
            successor={entry.successor}
          />
        )}
      </div>

      {/* The playground: the request leads, with what comes back under it.
          Beside them, what the request is made of: who is called, what goes
          in, what comes back. A switch on anything a request can change
          rewrites the request and the response. */}
      <Playground
        play={play}
        hint={
          <>
            You can{" "}
            <TextLink {...docLink("stackPipes")}>chain several pipes</TextLink>{" "}
            in one request.
          </>
        }
        // A pipe whose output fields come from its config has no fields
        // here to build a response from.
        response={outputs ? play.response : null}
      >
        {operations.length > 0 && (
          <Section
            icon="providers"
            label={entry.providerCount > 1 ? "Providers" : "Provider"}
            // The link comes with the sentence it explains.
            aside={
              billing && (
                <TextLink {...docLink("billingMode")}>Pipe billing</TextLink>
              )
            }
            lead={billing}
          >
            <ProviderTable rows={operations} lever={play.providers} />
          </Section>
        )}

        <Section
          icon="input"
          label="Input fields"
          lead={
            !inputs
              ? configuredByYou("input")
              : inputs.groups.length === 0 && "This pipe takes no input fields."
          }
        >
          {inputs && inputs.groups.length > 0 && (
            <InputFields groups={inputs.groups} lever={play.inputs} />
          )}
        </Section>

        <Section
          icon="output"
          label="Output fields"
          lead={!outputs && configuredByYou("output")}
        >
          {outputs && (
            <OutputFields
              enabled={outputs.enabled}
              optional={outputs.optional}
              lever={play.outputs}
            />
          )}
        </Section>

        <RequestSettings play={play} />
      </Playground>

      <Reference>
        {formConfig && (
          <ReferenceItem
            value="config-reference"
            label="Config reference"
            count={entry.configFieldCount}
          >
            <PayloadDocumenation
              formConfig={formConfig}
              vocabulary={entry.vocabulary}
              examplePayload={entry.examplePayload}
            />
          </ReferenceItem>
        )}

        {formConfig && (
          <ReferenceItem value="form-ui" label="Form UI" hint="Beta">
            <PipeFormPreview
              pipeId={entry.id}
              pipeLabel={entry.label}
              docsHref={docsLinkPaths.elementsReact}
            />
          </ReferenceItem>
        )}

        {video && (
          <ReferenceItem value="walkthrough" label="Walkthrough" hint="2 min">
            <HeaderVideoSection videoUrl={video} />
          </ReferenceItem>
        )}
      </Reference>

      <RelatedEntries label="Related pipes" entries={entry.related} />
    </div>
  );
}
