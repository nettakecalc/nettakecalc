/**
 * Cloudflare Pages Function: /api/geo
 * Returns visitor ISO country code & suggested UI language from Cloudflare edge metadata (request.cf.country).
 * Zero external API calls, zero storage, privacy-safe.
 */

const COUNTRY_TO_LANG = {
  // Chinese
  CN: "zh", TW: "zh", HK: "zh", MO: "zh",
  // Japanese
  JP: "ja",
  // German
  DE: "de", AT: "de", CH: "de", LI: "de",
  // Spanish
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es",
  VE: "es", EC: "es", UY: "es", PY: "es", BO: "es", CR: "es",
  PA: "es", DO: "es", GT: "es", HN: "es", SV: "es", NI: "es",
  // French
  FR: "fr", BE: "fr", LU: "fr", MC: "fr",
};

export async function onRequestGet(context) {
  const { request } = context;
  const cfCountry = (request.cf && request.cf.country)
    || request.headers.get("CF-IPCountry")
    || "US";
  const country = String(cfCountry).toUpperCase().slice(0, 2);
  const lang = COUNTRY_TO_LANG[country] || "en";

  return new Response(JSON.stringify({ ok: true, country, lang }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
