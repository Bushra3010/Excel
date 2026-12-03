# Content inventory: Best College Choices (English site)

Source: https://best-collage-choices.rayanshs372.workers.dev/en (canonical domain in the site's metadata: https://bestcollegechoices.com)
Captured: 2026-12-04, all pages from a single build (`oq40vyWG70H0ibSsRudWy`). The site was redeployed partway through the first crawl, so everything was crawled again from the new build. Some college names and slugs changed between the two builds.
Method: GET requests only, with a 1.5–3 s delay between them. No forms were submitted and `/api/*` was never called.

## Files

| File | What it holds |
|---|---|
| `colleges.json` | 81 programme objects (45 B.Tech, 16 MBA/PGDM, 20 Law). They combine the site's embedded dataset with the parsed detail page for each programme. |
| `admissions-data.json` | The raw dataset bundled in the site JS (`btech` / `mba` / `law`), each with `listing` (table head and rows), `score` (percentile-band table) and `steps` (roadmap). The directory, compare tool and admissions pages are all generated from it. |
| `site.json` | Navigation (main nav with the Locations dropdown, mobile menu, mobile bottom nav), footer columns, contact details, language picker, stats, disclaimers, brand assets, SEO defaults, the organisation's JSON-LD, the lead-form strings and options, and the full English UI string dictionary (`ui_strings_en`). |
| `manifest.webmanifest` | The site's PWA manifest. |
| `pages/*.md` | 24 non-college pages (list below). Each has front matter (slug, path, title, meta description, canonical, source) followed by the full `<main>` content in order: headings, lists, tables, FAQs (`**Q:**`), form fields and options (in backticks), buttons (`[button: …]`) and links with their targets. |
| `../public/images/` | All 15 images and icons served from the site's own domain: `images/*.webp` (5 campus and city photos), `images/logos/*` (8 logos), `brand/bcc-dp-light-1024.png`, `icon.svg`. |

## Pages captured (24)

home, about, admissions, admissions-btech, admissions-mba, admissions-law, admissions-process, admissions-counselling, admissions-score-guide, admissions-stories, guidance, colleges (directory, with all 81 cards server-rendered), compare-colleges, college-fees-guide, engineering-colleges, engineering-colleges-in-bangalore, mba-colleges, law-colleges, colleges-in-bangalore, colleges-in-delhi-ncr, colleges-in-uttarakhand, disclosures, privacy, terms.

College detail pages (81, `/en/colleges/<slug>`) are in `colleges.json`. Each one's full markdown is under `detail_page.markdown`.

## Gaps and caveats

- `/sitemap.xml` returns a Cloudflare error (1102). Pages were found from `llms.txt`, internal links and the embedded dataset.
- `/en/contact`, `/en/faq` and `/en/blog` return 404. There is no separate contact page; contact details live in the footer, on the About page and in the JSON-LD.
- No street address is published (structured data gives only country "IN"). There are no social media links anywhere; WhatsApp is the only channel.
- Only 8 colleges have logos (the ones featured on the home page). The other 73 have `logo: null`.
- No college is marked sponsored (`sponsored: false` for all 81).
- Detail pages carry no per-college cutoffs, specialisation lists or placement figures. The site says verified placement data is "not yet available". Score bands (JEE, CAT and CLAT percentiles) exist only per stream, in `admissions-data.json` and the admissions pages.
- Fees are previous-cycle (2026) benchmarks. Every page shows "Last verified: December 2026". For MBA, `annual_tuition_range_inr` is the total fee divided by 2, matching the site's own filter logic.
- Step 2 of the lead form (name, phone, role, stage, call time, consent) only renders client-side. Its labels, options and validation messages are in `site.json → lead_form`.
- The Hindi, Marathi, Assamese and Bengali versions (/hi, /mr, /as, /bn) were not captured, as requested.
