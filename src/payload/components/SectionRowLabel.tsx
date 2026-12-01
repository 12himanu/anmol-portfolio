"use client";

import { useRowLabel } from "@payloadcms/ui";
import { HOME_SECTIONS } from "../sections";

/** Shows "Showreel" / "Showreel (hidden)" instead of "Section 02" in the home sections list */
export function SectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ section?: string; enabled?: boolean }>();
  const label = HOME_SECTIONS.find((s) => s.value === data?.section)?.label ?? `Section ${(rowNumber ?? 0) + 1}`;
  return (
    <span style={{ opacity: data?.enabled === false ? 0.5 : 1 }}>
      {label}
      {data?.enabled === false ? " (hidden)" : ""}
    </span>
  );
}
