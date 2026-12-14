import { createFileRoute, Link } from "@tanstack/react-router";
import { Band, SectionHead } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { PrivacyRequestForm } from "@/components/privacy-request-form";
import { seo } from "@/lib/seo";

const steps = [
  "We read your request and handle it as the data protection law that applies to you requires.",
  "The customer that holds your details is responsible for acting on an objection or a deletion request.",
  "Only a data source can remove you from its own database, through the opt-out its privacy notice describes.",
];

const link =
  "font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary";

export const Route = createFileRoute("/_landing/privacy-request")({
  staticData: { close: false },
  head: () => ({
    ...seo({
      title: "Privacy request",
      description:
        "If a pipe0 customer looked up your details, use this form to opt out, to ask about them, or to ask for deletion.",
      path: "/privacy-request",
    }),
  }),
  component: PrivacyRequestPage,
});

function PrivacyRequestPage() {
  return (
    <>
      <PageHero
        title="Opt out or ask about your data."
        lede="If a pipe0 customer looked up your details, use this form to object, to ask about them, or to ask for deletion. You do not need an account."
        actions={false}
      />

      <Band>
        <div className="relative px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
          <PrivacyRequestForm />
        </div>
      </Band>

      <Band>
        <SectionHead title="What happens next" />
        <div className="border-t border-[var(--rule)] px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
          <div className="max-w-2xl space-y-4 text-[16px] leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-3 pl-5">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              pipe0 keeps no contact database of its own. Section 6A of the{" "}
              <Link className={link} to="/resources/legal/privacy-policy">
                privacy policy
              </Link>{" "}
              explains where the data comes from and who is responsible for it.
            </p>
          </div>
        </div>
      </Band>
    </>
  );
}
