export const FREE_LIMITS = {
  database: 500 * 1024 * 1024,
  storage: 1024 * 1024 * 1024,
};

export function usageLevel(used: number, limit: number) {
  const percent = Math.min(100, Math.round((used / limit) * 1000) / 10);
  const tone = percent >= 90 ? "danger" : percent >= 70 ? "warning" : "ok";
  return { percent, tone } as const;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(0, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
