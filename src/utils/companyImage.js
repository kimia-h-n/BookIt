// Company photos are hosted on Unsplash's image CDN (free to use, hotlinking allowed).
// `company.img` stores the base photo URL; size and quality are chosen here, per use,
// so a 64px thumbnail in "My Bookings" doesn't download a 1200px hero image.

const PARAMS = 'auto=format&fit=crop&q=70';

export function getCompanyImage(company, { width = 600, height = 400 } = {}) {
  const base = company?.img;
  if (typeof base !== 'string' || !/^https?:\/\//.test(base)) return FALLBACK_IMAGE;
  // The CDN serves 2x the layout size so photos stay sharp on high-density screens.
  return `${base}?${PARAMS}&w=${width * 2}&h=${height * 2}`;
}

// Shown when a company has no photo or the CDN is unreachable (offline, blocked, ...).
// Inline SVG: needs no network request, so it can never fail itself.
export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
       <rect width="600" height="400" fill="#e5e7eb"/>
       <g fill="none" stroke="#9ca3af" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
         <rect x="210" y="140" width="180" height="130" rx="16"/>
         <circle cx="300" cy="205" r="34"/>
         <path d="M255 140l12-22h66l12 22"/>
       </g>
     </svg>`
  );
