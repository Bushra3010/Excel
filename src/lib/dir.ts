import type { College } from "./content";
import type { DirCollege } from "@/components/CollegeDirectory";

/** Trim a college down to what the client-side directory needs. */
export function toDir(c: College): DirCollege {
  return {
    slug: c.slug,
    name: c.name,
    stream_key: c.stream_key,
    programme: c.programme,
    campus_location: c.campus_location,
    city_label: c.city_label,
    region_label: c.region_label,
    fee_label: c.fee_label,
    admission_routes: c.admission_routes,
    logo: c.logo,
    listing_number: c.listing_number,
    annual_tuition_range_inr: c.annual_tuition_range_inr,
  };
}
