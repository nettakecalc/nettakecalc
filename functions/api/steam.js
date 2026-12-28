/**
 * Cloudflare Pages Function: /api/steam
 * Public Steam Store metadata + Steam-purchased review count proxy for nettakecalc.com
 *
 * Security & Reliability:
 * - Domain anti-hotlink allowlist (nettakecalc.com, www.nettakecalc.com, and same-origin Pages preview URLs)
 * - Strict 1-8 digit numeric AppID validation
 * - 6-hour Cloudflare edge cache for valid games; 10-minute edge cache for 404/invalid apps
 * - Upstream timeout protection (6s)
 */

const ALLOWED_HOSTS = new Set([
  "nettakecalc.com",
  "www.nettakecalc.com",
  "localhost",
  "127.0.0.1",
]);

// Approximate USD conversion rates for regional price comparison
const FX_TO_USD = {
  USD: 1.0,
  EUR: 1.08,
  CNY: 0.138,
  BRL: 0.17,
  GBP: 1.27,
  JPY: 0.0065,
};

function isAllowedRequest(request, requestUrl) {
  const secFetchSite = (request.headers.get("Sec-Fetch-Site") || "").toLowerCase();
  if (secFetchSite === "same-origin") {
    return true;
  }

  const origin = request.headers.get("Origin");
  const referer = request.headers.get("Referer");

  const checkUrlHost = (raw) => {
    if (!raw) return false;
    try {
      const host = new URL(raw).hostname.toLowerCase();
      if (host === requestUrl.hostname.toLowerCase()) return true;
      if (ALLOWED_HOSTS.has(host)) return true;
      if (host.endsWith(".pages.dev") && host.includes("nettakecalc")) return true;
      return false;
    } catch {
      return false;
    }
  };

  if (origin) return checkUrlHost(origin);
  if (referer) return checkUrlHost(referer);
  return false;
}

function jsonResponse(payload, status, cacheSeconds, originHeader) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cacheSeconds > 0
      ? `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`
      : "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Vary": "Origin",
  };
  if (originHeader) {
    headers["Access-Control-Allow-Origin"] = originHeader;
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

function cloneForEdgeCache(response) {
  const cachedHeaders = new Headers(response.headers);
  cachedHeaders.delete("Access-Control-Allow-Origin");
  cachedHeaders.delete("X-NetTake-Cache");
  return new Response(response.clone().body, {
    status: response.status,
    statusText: response.statusText,
    headers: cachedHeaders,
  });
}

async function fetchJsonWithTimeout(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "NetTakeCalc/1.0 (+https://nettakecalc.com)",
        "Accept": "application/json",
      },
    });
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

function extractPrice(appDetailsObj, appid) {
  const entry = appDetailsObj && appDetailsObj[appid];
  if (!entry || !entry.success || !entry.data || !entry.data.price_overview) {
    return null;
  }
  const p = entry.data.price_overview;
  const currency = p.currency || "USD";
  const initial = typeof p.initial === "number" ? p.initial / 100 : 0;
  const finalPrice = typeof p.final === "number" ? p.final / 100 : initial;
  const usdRate = FX_TO_USD[currency] || 1;
  return {
    currency,
    initial,
    final: finalPrice,
    discountPercent: p.discount_percent || 0,
    formatted: p.initial_formatted || p.final_formatted || "",
    approxUsd: Number((initial * usdRate).toFixed(2)),
  };
}

export async function onRequestGet(context) {
  const { request } = context;
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("Origin") || "";

  if (!isAllowedRequest(request, requestUrl)) {
    return jsonResponse(
      { ok: false, error: "Forbidden: requests must originate from nettakecalc.com." },
      403,
      0,
      ""
    );
  }

  const appid = (requestUrl.searchParams.get("appid") || "").trim();
  if (!/^\d{1,8}$/.test(appid)) {
    return jsonResponse(
      { ok: false, error: "Invalid AppID. Please enter a 1 to 8 digit Steam AppID." },
      400,
      0,
      origin
    );
  }

  // Normalized edge cache key
  const cache = caches.default;
  const cacheKey = new Request(`https://nettakecalc.com/api/steam?appid=${appid}`, {
    method: "GET",
  });

  const cached = await cache.match(cacheKey);
  if (cached) {
    const res = new Response(cached.body, cached);
    res.headers.set("X-NetTake-Cache", "HIT");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (origin) {
      res.headers.set("Access-Control-Allow-Origin", origin);
    } else {
      res.headers.delete("Access-Control-Allow-Origin");
    }
    return res;
  }

  // Fetch public Steam Store data in parallel
  const [usRes, cnRes, deRes, brRes, reviewRes] = await Promise.all([
    fetchJsonWithTimeout(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=us&l=en`),
    fetchJsonWithTimeout(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=cn&filters=price_overview`),
    fetchJsonWithTimeout(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=de&filters=price_overview`),
    fetchJsonWithTimeout(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=br&filters=price_overview`),
    fetchJsonWithTimeout(`https://store.steampowered.com/appreviews/${appid}?json=1&language=all&purchase_type=steam&num_per_page=0`),
  ]);

  // Distinguish transient Steam upstream timeout/rate-limit from true 404 (never cache upstream errors)
  if (!usRes.ok || !usRes.data) {
    const upstreamStatus = usRes.status === 429 ? 503 : 502;
    const errorMsg = usRes.status === 429
      ? "Steam Store is temporarily rate-limiting requests. Please retry in a few seconds."
      : "Could not reach Steam Store right now. Please try again shortly.";
    return jsonResponse(
      { ok: false, error: errorMsg, appid, upstreamStatus: usRes.status },
      upstreamStatus,
      0,
      origin
    );
  }

  const usData = usRes.data;
  const cnData = cnRes.ok ? cnRes.data : null;
  const deData = deRes.ok ? deRes.data : null;
  const brData = brRes.ok ? brRes.data : null;
  const reviewData = reviewRes.ok ? reviewRes.data : null;

  const usEntry = usData[appid];
  if (!usEntry || !usEntry.success || !usEntry.data) {
    const notFoundResp = jsonResponse(
      { ok: false, error: "Steam app not found or unavailable publicly.", appid },
      404,
      600,
      origin
    );
    notFoundResp.headers.set("X-NetTake-Cache", "MISS");
    context.waitUntil(cache.put(cacheKey, cloneForEdgeCache(notFoundResp)));
    return notFoundResp;
  }

  const data = usEntry.data;
  const isFree = Boolean(data.is_free);
  const comingSoon = Boolean(data.release_date && data.release_date.coming_soon);
  const releaseDate = (data.release_date && data.release_date.date) || "";

  const usPrice = extractPrice(usData, appid);
  const cnPrice = extractPrice(cnData, appid);
  const dePrice = extractPrice(deData, appid);
  const brPrice = extractPrice(brData, appid);

  // Estimate blended worldwide regional pricing discount vs US list price
  // Default regional mix: 35% US, 30% EU/UK, 25% CN/APAC, 10% LATAM/ROW
  let estimatedRegionalDiscount = 22;
  if (!isFree && usPrice && usPrice.initial > 0) {
    const usRatio = 1.0;
    const euRatio = dePrice && dePrice.approxUsd > 0 ? Math.min(1.15, dePrice.approxUsd / usPrice.initial) : 0.96;
    const cnRatio = cnPrice && cnPrice.approxUsd > 0 ? Math.min(1.05, cnPrice.approxUsd / usPrice.initial) : 0.55;
    const brRatio = brPrice && brPrice.approxUsd > 0 ? Math.min(1.05, brPrice.approxUsd / usPrice.initial) : 0.52;
    const blendedRatio = 0.35 * usRatio + 0.30 * euRatio + 0.25 * cnRatio + 0.10 * brRatio;
    estimatedRegionalDiscount = Math.max(0, Math.min(60, Math.round((1 - blendedRatio) * 100)));
  }

  const summary = (reviewData && reviewData.query_summary) || {};
  const steamReviews = Number(summary.total_reviews || 0);
  const totalPositive = Number(summary.total_positive || 0);
  const positivePct = steamReviews > 0 ? Math.round((totalPositive / steamReviews) * 100) : 0;

  const payload = {
    ok: true,
    appid,
    name: String(data.name || `Steam App ${appid}`),
    type: String(data.type || "game"),
    headerImage: typeof data.header_image === "string" ? data.header_image : "",
    isFree,
    comingSoon,
    releaseDate,
    usPriceUsd: usPrice ? usPrice.initial : 0,
    currentSaleDiscount: usPrice ? usPrice.discountPercent : 0,
    regionalPrices: {
      US: usPrice,
      EU: dePrice,
      CN: cnPrice,
      BR: brPrice,
    },
    estimatedRegionalDiscount,
    steamReviews,
    positivePct,
    fetchedAt: new Date().toISOString(),
  };

  const okResp = jsonResponse(payload, 200, 21600, origin);
  okResp.headers.set("X-NetTake-Cache", "MISS");
  context.waitUntil(cache.put(cacheKey, cloneForEdgeCache(okResp)));
  return okResp;
}
