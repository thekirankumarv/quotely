export function financialYear(date: Date) {
  const year = date.getFullYear();
  const start = date.getMonth() >= 3 ? year : year - 1;
  return `${start}-${String(start + 1).slice(-2)}`;
}

export function formatDocNumber(pattern: string, seq: number, rev: number, date: Date) {
  return pattern
    .replaceAll("{SEQ}", String(seq))
    .replaceAll("{REV}", String(rev))
    .replaceAll("{FY}", financialYear(date))
    .replaceAll("{YYYY}", String(date.getFullYear()))
    .replaceAll("{MM}", String(date.getMonth() + 1).padStart(2, "0"));
}
