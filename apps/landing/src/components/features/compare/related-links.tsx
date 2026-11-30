import { Link } from "@tanstack/react-router";
import { Fragment } from "react";

/** The "Keep reading" line that closes a comparison page's last band. */
export function RelatedLinks({
  links,
}: {
  links: { label: string; href: string }[];
}) {
  return (
    <p className="border-t border-[var(--rule)] px-6 py-5 text-[14.5px] text-muted-foreground sm:px-10 lg:px-12">
      Keep reading:{" "}
      {links.map((link, i) => (
        <Fragment key={link.href}>
          {i > 0 && <span aria-hidden> · </span>}
          <Link
            to={link.href}
            className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
          >
            {link.label}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
