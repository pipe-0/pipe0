import {
  type PartIcon,
  PlasticIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { Rows } from "@/components/features/pipe-catalog/section";
import type {
  Playground,
  Setting,
} from "@/components/features/pipe-catalog/use-playground";
import { TextLink } from "@/components/text-link";
import { Switch } from "@/components/ui/switch";
import { docLink } from "@/lib/doc-link";
import type { ReactNode } from "react";

/**
 * The settings of a request as a whole, pipes and searches alike: whether it
 * asks for widgets, and whether it spells out every option.
 */
export function RequestSettings({ play }: { play: Playground }) {
  const { widgets, full } = play;
  if (!widgets || !full) return null;
  return (
    <Rows className="divide-y divide-[var(--rule)] py-0">
      <SettingRow
        icon="widgets"
        label="Widgets"
        does="Return widgets"
        setting={widgets}
      >
        What a UI needs to show a field.{" "}
        <TextLink {...docLink("widgets")}>Learn more</TextLink>
      </SettingRow>
      <SettingRow
        icon="config"
        label="Full config"
        does="Show the full config"
        setting={full}
      >
        Every option, defaults included.
      </SettingRow>
    </Rows>
  );
}

function SettingRow({
  icon,
  label,
  does,
  setting,
  children,
}: {
  icon: PartIcon;
  label: string;
  /** What the switch does, for a reader who cannot see the row. */
  does: string;
  setting: Setting;
  children: ReactNode;
}) {
  return (
    // The words run on under the switch, so a sentence keeps to one line.
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 py-2.5">
      <PlasticIcon name={icon} />
      <h2 className="text-[13px] font-medium text-foreground">{label}</h2>
      <Switch
        checked={setting.on}
        onChange={setting.toggle}
        aria-label={does}
      />
      <p className="col-span-2 col-start-2 text-[12.5px] leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}
