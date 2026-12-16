import { FieldRow } from "@/components/features/pipe-catalog/field-row";
import type { Lever } from "@/components/features/pipe-catalog/use-playground";
import { Switch } from "@/components/ui/switch";
import type { FieldRowData } from "@/lib/catalog-entry.server";
import { cn } from "@/lib/utils";

/*
 * A catalog entry's fields, as two lists of names. Every field ends in the
 * same switch: on, it is sent, or it comes back. A switch a request cannot
 * move stays in its place, dimmed, and says why when it is pointed at. A list
 * with no request beside it (a deprecated entry) says the same in words. So
 * does a list read as text: a switch says nothing there, so the default is
 * also written out of sight.
 */

const WORD = "text-[12.5px] text-muted-foreground";

type InputGroup = {
  condition: "all" | "atLeastOne" | "none";
  fields: FieldRowData[];
};

/** Input fields, grouped by the rule they share. */
export function InputFields({
  groups,
  lever,
}: {
  groups: InputGroup[];
  /** The lever on a group's fields. None on a page with no request. */
  lever?: (group: InputGroup) => Lever;
}) {
  return (
    <div>
      {groups.map((group, index) => {
        const switches = lever?.(group);
        const required = group.condition === "all";
        const oneOf = group.condition === "atLeastOne";
        return (
          <div
            key={index}
            // A line joins the fields of which the entry needs one.
            className={cn(
              oneOf && "my-1 border-l border-[var(--rule-strong)] pl-3",
            )}
          >
            {oneOf && <p className={cn(WORD, "pt-0.5")}>At least one of</p>}
            {group.fields.map(({ name, ...field }) => (
              <FieldRow
                key={name}
                field={{ name, ...field }}
                muted={switches && !switches.on(name)}
                end={
                  <>
                    {required && <span className={WORD}>required</span>}
                    {!required && !oneOf && (
                      <span className={switches ? "sr-only" : WORD}>
                        optional
                      </span>
                    )}
                    {switches && (
                      <Switch
                        checked={required || switches.on(name)}
                        locked={
                          required
                            ? "A required field is always sent"
                            : switches.last(name)
                              ? "A request sends at least one of these"
                              : undefined
                        }
                        onChange={() => switches.toggle(name)}
                        aria-label={`Send ${name}`}
                      />
                    )}
                  </>
                }
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Output fields. Without a lever the list says which are off by default. */
export function OutputFields({
  enabled,
  optional,
  lever,
}: {
  /** On by default. */
  enabled: FieldRowData[];
  /** Off until the request asks for them. */
  optional: FieldRowData[];
  lever?: Lever;
}) {
  const on = (field: FieldRowData) =>
    lever ? lever.on(field.name) : enabled.includes(field);

  return (
    <div>
      {[...enabled, ...optional].map((field) => (
        <FieldRow
          key={field.name}
          field={field}
          muted={!on(field)}
          end={
            lever ? (
              <>
                {optional.includes(field) && (
                  <span className="sr-only">off by default</span>
                )}
                <Switch
                  checked={on(field)}
                  locked={
                    // A pipe waits in a yield field, so it cannot be left out.
                    field.type === "yield"
                      ? "The pipe waits on this field, so it always comes back"
                      : lever.last(field.name)
                        ? "A request asks for at least one output field"
                        : undefined
                  }
                  onChange={() => lever.toggle(field.name)}
                  aria-label={`Return ${field.name}`}
                />
              </>
            ) : (
              !on(field) && <span className={WORD}>off by default</span>
            )
          }
        />
      ))}
    </div>
  );
}
