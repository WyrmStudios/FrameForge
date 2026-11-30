import type { MasteryCounts } from "../types/mastery";

/** Unobtainable is already outside `total`, so it never appears on the line. */
export function progressText(counts: MasteryCounts, label: string): { text: string; title: string } {
  const unknown = counts.unknown > 0 ? ` · ${counts.unknown} unknown` : "";
  const title = `${label}: ${counts.mastered} mastered, ${counts.partial} partial, ${counts.missing} missing` + (counts.unknown > 0 ? `, ${counts.unknown} unknown` : "");
  return { text: `${label} ${counts.mastered} / ${counts.total} mastered${unknown}`, title };
}
