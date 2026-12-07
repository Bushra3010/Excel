/**
 * Banner photos for page heroes. A page or college can list its own photos
 * (e.g. a college's real campus shots); until then these stock campus photos
 * are picked by topic so every page opens with pictures.
 */
const IMG = {
  campus: "/images/campus-split-hd.webp",
  study: "/images/campus-study-hd.webp",
  bengaluru: "/images/city-bengaluru-hd.webp",
  delhi: "/images/city-delhi-ncr-hd.webp",
  uttarakhand: "/images/city-uttarakhand-hd.webp",
};

const all = [IMG.campus, IMG.bengaluru, IMG.study, IMG.delhi, IMG.uttarakhand];

/** Rotate the list so different pages lead with different photos. */
function from(first: string, count = 3) {
  const start = all.indexOf(first);
  return Array.from({ length: count }, (_, k) => all[(start + k) % all.length]);
}

export function bannerImagesForRoute(route: string): string[] {
  const r = route.toLowerCase();
  if (r.includes("bangalore") || r.includes("bengaluru")) return from(IMG.bengaluru);
  if (r.includes("delhi")) return from(IMG.delhi);
  if (r.includes("uttarakhand")) return from(IMG.uttarakhand);
  if (r.includes("engineering") || r.includes("btech")) return from(IMG.campus);
  if (r.includes("mba") || r.includes("law") || r.includes("admission") || r.includes("guidance")) return from(IMG.study);
  return from(IMG.campus, 2);
}

/** A college's own banner photos if it has them, otherwise photos for its city. */
export function bannerImagesForCollege(c: { banners?: string[] | null; region_label: string; stream_key: string }): string[] {
  if (c.banners?.length) return c.banners;
  const byRegion = bannerImagesForRoute(c.region_label);
  return byRegion[0] !== IMG.campus ? byRegion : bannerImagesForRoute(c.stream_key);
}
