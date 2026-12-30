export type Platform = "mac" | "windows";

/** A preference, not compatibility detection. Always keep the other link. */
export function downloadPlatform(userAgent: string): Platform | undefined {
  if (/Android|iPad|iPhone|iPod|Mobile/i.test(userAgent)) return;
  if (/Windows NT/i.test(userAgent)) return "windows";
  if (/Macintosh/i.test(userAgent)) return "mac";
}
