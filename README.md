# Coupa ROI assessment

Static website calculator for GitHub + Vercel.

## Files

- `index.html` — page structure
- `styles.css` — Pivot-inspired styling
- `script.js` — ROI logic and CTA logic
- `vercel.json` — optional Vercel config

## Form fields

Required:
- Company name
- Annual revenue
- Employees
- Coupa renewal date (MM/YYYY)

Optional:
- Annual AP invoices

## Fixes in this package

- `Calculate my ROI` works.
- Annual revenue formats as currency with dollar sign and commas while typing.
- Employees and AP invoices format with commas while typing.
- Annual addressable spend has been fully removed.
- Renewal date label includes `(MM/YYYY)`.
- Native browser validation popups are replaced with inline validation.
- Negative ROI CTA is `Explore Coupa alternatives` and links to `https://home.pivotapp.ai/`.

## CTA logic

- Ahead of benchmark: `Schedule an ROI review`
- Positive but below benchmark: `See how you compare`
- Negative ROI: `Explore Coupa alternatives`

## Deploy

1. Upload these files to GitHub.
2. Import the repo into Vercel.
3. Deploy as a static site.
