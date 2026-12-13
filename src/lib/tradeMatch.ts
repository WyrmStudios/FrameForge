/** Split "Primed Continuity (R10)" (EE.log) or "… (rank 10)" (whisper) into a lowercase name and a rank. */
export function splitRank(item: string): { name: string; rank?: number } {
  const m = item.match(/^(.*?)\s*\((?:R|rank )(\d+)\)\s*$/i);
  return m ? { name: m[1].trim().toLowerCase(), rank: Number(m[2]) } : { name: item.trim().toLowerCase() };
}

/** The listing a traded item belongs to: same name, and the same rank when the trade names one. */
export function matchOrder<T extends { rank?: number }>(orders: T[], item: string, nameOf: (o: T) => string): T | undefined {
  const { name, rank } = splitRank(item);
  const named = orders.filter(o => nameOf(o).toLowerCase() === name);
  if (rank === undefined) return named[0];
  return named.find(o => o.rank === rank) ?? named.find(o => o.rank === undefined);
}
