(function () {
    "use strict";

    // =========================================================================
    // 1. CENTRALIZED VERIFIED FEE CONFIGURATION (LAST VERIFIED: 2026-12-28)
    // =========================================================================
    const LAST_VERIFIED = "2026-12-30";

    // =========================================================================
    // 1B. MONETIZATION & AFFILIATE CONFIG (SAFE DEFAULTS: ALL OFF UNTIL CONFIGURED)
    // =========================================================================
    const MONETIZATION_CONFIG = {
      affiliatesEnabled: false,
      adsEnabled: false,
      adsenseClient: "", // e.g. "ca-pub-xxxxxxxxxxxxxxxx"
      adSlots: {
        mid: "", // e.g. "1234567890"
      },
      // Affiliate items: only shown when affiliatesEnabled === true and url is a valid https:// link
      affiliates: [
        {
          id: "fx-payout",
          platforms: ["steam", "etsy", "roblox", "gumroad", "whop", "patreon"],
          url: "",
          badge: "Partner",
          title: {
            en: "Reduce cross-border FX & wire payout fees",
            zh: "降低跨境结汇与电汇损耗",
            ja: "海外送金・為替手数料を抑える",
            de: "Grenzüberschreitende FX-Gebühren senken",
            es: "Reduce las comisiones de cambio FX",
            fr: "Réduisez vos frais de change internationaux",
          },
          desc: {
            en: "Compare multi-currency payout accounts to save 1%–3% on international transfers.",
            zh: "对比多币种跨境收款方案，通常可减少 1%–3% 的隐形汇损。",
            ja: "複数通貨対応の受取口座を比較し、為替コストを1〜3%削減できます。",
            de: "Vergleichen Sie Mehrwährungskonten, um 1–3 % bei Auszahlungen zu sparen.",
            es: "Compara cuentas multidivisa para ahorrar entre un 1 % y 3 % en transferencias.",
            fr: "Comparez les comptes multidevises pour économiser 1 à 3 % sur vos virements.",
          },
          cta: {
            en: "Compare Payout Options →",
            zh: "查看收款对比 →",
            ja: "受取オプションを見る →",
            de: "Optionen vergleichen →",
            es: "Ver opciones →",
            fr: "Comparer les options →",
          },
          disclosure: {
            en: "Partner link: NetTake may earn a referral commission at no extra cost to you.",
            zh: "推广声明：通过合作链接注册可能为 NetTake 带来佣金，不增加您的费用。",
            ja: "提携リンク：経由での登録により当サイトが紹介料を得る場合があります。",
            de: "Partnerlink: NetTake erhält ggf. eine Provision ohne Mehrkosten für Sie.",
            es: "Enlace de socio: NetTake puede recibir una comisión sin costo adicional.",
            fr: "Lien partenaire : NetTake peut percevoir une commission sans surcoût.",
          },
        },
      ],
    };
    let adsenseScriptInjected = false;

    const PLATFORM_CONFIG = {
      steam: {
        tiers: [
          { upTo: 10000000, cut: 0.30 },
          { upTo: 50000000, cut: 0.25 },
          { upTo: Infinity, cut: 0.20 },
        ],
        directFeeUsd: 100,
        directRecoupAdjustedGross: 1000,
        treaties: [
          { id: "us", rate: 0.00, label: { en: "US / UK / DE / JP / CA / PL (0% Treaty)", zh: "美国 / 英 / 德 / 日 / 加 / 波兰 (0% 协定)", ja: "米国 / 英 / 独 / 日本 / 加 (0% 条約)", de: "USA / UK / DE / JP / CA (0% Abkommen)", es: "EE.UU. / UK / DE / JP / CA (0% Tratado)", fr: "États-Unis / UK / DE / JP / CA (0%)" } },
          { id: "cn", rate: 0.10, label: { en: "China / South Korea / Mexico (10% Treaty)", zh: "中国大陆 / 韩国 / 墨西哥 (10% 协定)", ja: "中国 / 韓国 / メキシコ (10% 条約)", de: "China / Südkorea / Mexiko (10%)", es: "China / Corea del Sur / México (10%)", fr: "Chine / Corée du Sud / Mexique (10%)" } },
          { id: "in", rate: 0.15, label: { en: "India / Australia / New Zealand (15%)", zh: "印度 / 澳大利亚 / 新西兰 (15%)", ja: "インド / 豪州 / NZ (15%)", de: "Indien / Australien / NZ (15%)", es: "India / Australia / NZ (15%)", fr: "Inde / Australie / NZ (15%)" } },
          { id: "none", rate: 0.30, label: { en: "No Treaty / Missing TIN (30% IRS)", zh: "无税务协定 / 未填税号 (30% 预提税)", ja: "条約なし / TIN未提出 (30%)", de: "Kein Abkommen / Ohne TIN (30%)", es: "Sin tratado / Sin TIN (30%)", fr: "Sans traité / Sans TIN (30%)" } },
        ],
        regionPresets: {
          us: { discount: 0.00, vat: 0.00 },
          eu: { discount: 0.04, vat: 0.19 },
          cn: { discount: 0.45, vat: 0.06 },
          row: { discount: 0.48, vat: 0.12 },
        },
      },
      etsy: {
        listingFeeUsd: 0.20,
        transactionRate: 0.065,
        offsiteCapUsd: 100,
        currencyConvRate: 0.025,
        countries: [
          { code: "US", name: "United States", procPct: 0.03, procFlat: 0.25, regPct: 0.00, vatOnFees: 0.00 },
          { code: "UK", name: "United Kingdom", procPct: 0.04, procFlat: 0.25, regPct: 0.0048, vatOnFees: 0.20 },
          { code: "CA", name: "Canada", procPct: 0.03, procFlat: 0.19, regPct: 0.0050, vatOnFees: 0.00 },
          { code: "DE", name: "Germany", procPct: 0.04, procFlat: 0.32, regPct: 0.00, vatOnFees: 0.19 },
          { code: "FR", name: "France", procPct: 0.04, procFlat: 0.32, regPct: 0.0114, vatOnFees: 0.20 },
          { code: "IT", name: "Italy", procPct: 0.04, procFlat: 0.32, regPct: 0.0080, vatOnFees: 0.22 },
          { code: "ES", name: "Spain", procPct: 0.04, procFlat: 0.32, regPct: 0.0088, vatOnFees: 0.21 },
          { code: "AT", name: "Austria", procPct: 0.04, procFlat: 0.32, regPct: 0.0107, vatOnFees: 0.20 },
          { code: "AU", name: "Australia", procPct: 0.03, procFlat: 0.17, regPct: 0.00, vatOnFees: 0.10 },
          { code: "NZ", name: "New Zealand", procPct: 0.03, procFlat: 0.18, regPct: 0.00, vatOnFees: 0.15 },
          { code: "IN", name: "India", procPct: 0.05, procFlat: 0.30, regPct: 0.0005, vatOnFees: 0.18 },
          { code: "TR", name: "Turkey", procPct: 0.065, procFlat: 0.35, regPct: 0.0197, vatOnFees: 0.20 },
        ],
      },
      roblox: {
        standardRate: 0.0038,
        legacyRate: 0.0035,
        eligible18Rate: 0.0054,
        minRobux: 30000,
      },
      gumroad: {
        directPct: 0.10,
        directFlat: 0.50,
        directHighVolPct: 0.05,
        discoverPct: 0.30,
        cardPct: 0.029,
        cardFlat: 0.30,
      },
      whop: {
        baseFreePct: 0.00,
        baseMarketplacePct: 0.03,
        cardPct: 0.027,
        cardFlat: 0.30,
        intlCardExtraPct: 0.015,
        taxAddonPct: 0.005,
      },
      patreon: {
        plans: {
          standard: { pct: 0.10 },
          legacyPro: { pct: 0.08 },
          proMerch: { pct: 0.11 },
          founders: { pct: 0.05 },
        },
        cardPct: 0.029,
        cardFlat: 0.30,
        iosCutPct: 0.30,
      },
      tiktok: {
        regions: {
          us_std: { pct: 0.06, currency: "$", label: { en: "US — Standard Categories (6% referral)", zh: "美国站 — 标准类目（6% 平台佣金）", ja: "米国 — 標準カテゴリー（6% 手数料）", de: "USA — Standardkategorien (6% Gebühr)", es: "EE.UU. — Categorías estándar (6% comisión)", fr: "États-Unis — Catégories standard (6%)" } },
          us_reduced: { pct: 0.05, currency: "$", label: { en: "US — Pre-Owned / Fine Jewelry (5% referral)", zh: "美国站 — 二手 / 精选珠宝类目（5% 佣金）", ja: "米国 — 中古・ジュエリー（5% 手数料）", de: "USA — Gebraucht / Schmuck (5% Gebühr)", es: "EE.UU. — Segunda mano / Joyería (5%)", fr: "États-Unis — Occasion / Bijoux (5%)" } },
          uk_std: { pct: 0.09, currency: "$", label: { en: "UK — Standard Categories (9% commission)", zh: "英国站 — 标准类目（9% 平台佣金）", ja: "英国 — 標準カテゴリー（9% 手数料）", de: "UK — Standardkategorien (9% Gebühr)", es: "Reino Unido — Estándar (9% comisión)", fr: "Royaume-Uni — Standard (9%)" } },
        },
      },
      upwork: {
        defaultFeePct: 10,
        connectUsd: 0.15,
        withdrawals: {
          ach: { fee: 0, label: { en: "US Direct Deposit / ACH ($0)", zh: "美国银行直接存款 / ACH（$0）", ja: "米国銀行直接振込 / ACH（$0）", de: "US-Direktüberweisung / ACH (0 $)", es: "Depósito directo EE.UU. / ACH ($0)", fr: "Virement direct US / ACH (0 $)" } },
          local: { fee: 0.99, label: { en: "Direct to Local Bank ($0.99)", zh: "提现至本地银行（$0.99）", ja: "現地銀行への直接出金（$0.99）", de: "Direkt auf lokale Bank (0,99 $)", es: "Directo a banco local ($0.99)", fr: "Direct vers banque locale (0,99 $)" } },
          paypal: { fee: 2.00, label: { en: "PayPal / Payoneer ($2.00)", zh: "PayPal / Payoneer 提现（$2.00）", ja: "PayPal / Payoneer 出金（$2.00）", de: "PayPal / Payoneer (2,00 $)", es: "PayPal / Payoneer ($2.00)", fr: "PayPal / Payoneer (2,00 $)" } },
          wire: { fee: 50.00, label: { en: "USD Wire Transfer ($50.00)", zh: "美元国际电汇 Wire（$50.00）", ja: "米ドル国際電信送金（$50.00）", de: "USD-Auslandsüberweisung (50,00 $)", es: "Transferencia bancaria USD ($50.00)", fr: "Virement international USD (50,00 $)" } },
        },
      },
      fiverr: {
        sellerPct: 0.20,
        buyerPct: 0.055,
        smallOrderThreshold: 100,
        smallOrderFee: 3.00,
        withdrawals: {
          paypal: { fee: 0, label: { en: "PayPal ($0 withdrawal)", zh: "PayPal 提现（$0 手续费）", ja: "PayPal 出金（$0）", de: "PayPal (0 $ Auszahlung)", es: "PayPal ($0 retiro)", fr: "PayPal (0 $ retrait)" } },
          direct: { fee: 1.00, label: { en: "US Direct Deposit ($1.00)", zh: "美国银行直接存款（$1.00）", ja: "米国銀行直接振込（$1.00）", de: "US-Direktüberweisung (1,00 $)", es: "Depósito directo EE.UU. ($1.00)", fr: "Virement direct US (1,00 $)" } },
          payoneer: { fee: 3.00, label: { en: "Bank Transfer / Payoneer ($3.00)", zh: "银行转账 / Payoneer（$3.00）", ja: "銀行振込 / Payoneer（$3.00）", de: "Banküberweisung / Payoneer (3,00 $)", es: "Transferencia / Payoneer ($3.00)", fr: "Virement / Payoneer (3,00 $)" } },
        },
      },
      youtube: {
        longFormShare: 0.55,
        shortsShare: 0.45,
      },
      stripePaypal: {
        presets: {
          stripe_us: { pct: 0.029, flat: 0.30, cap: Infinity, label: { en: "Stripe — US Online Card / Wallets (2.9% + $0.30)", zh: "Stripe — 美国在线卡 / 电子钱包（2.9% + $0.30）", ja: "Stripe — 米国オンラインカード / ウォレット（2.9% + $0.30）", de: "Stripe — US-Onlinekarte / Wallets (2,9% + 0,30 $)", es: "Stripe — Tarjeta online EE.UU. / Wallets (2.9% + $0.30)", fr: "Stripe — Carte en ligne US / Wallets (2,9% + 0,30 $)" } },
          stripe_intl: { pct: 0.044, flat: 0.30, cap: Infinity, label: { en: "Stripe — International Card (+1.5% → 4.4% + $0.30)", zh: "Stripe — 国际银行卡（+1.5% → 4.4% + $0.30）", ja: "Stripe — 国際カード（+1.5% → 4.4% + $0.30）", de: "Stripe — Internationale Karte (+1,5% → 4,4% + 0,30 $)", es: "Stripe — Tarjeta internacional (+1.5% → 4.4% + $0.30)", fr: "Stripe — Carte internationale (+1,5% → 4,4% + 0,30 $)" } },
          stripe_intl_fx: { pct: 0.054, flat: 0.30, cap: Infinity, label: { en: "Stripe — Intl Card + Currency Conv. (5.4% + $0.30)", zh: "Stripe — 国际卡 + 货币转换（5.4% + $0.30）", ja: "Stripe — 国際カード＋通貨換算（5.4% + $0.30）", de: "Stripe — Intl. Karte + Währungsumrechnung (5,4% + 0,30 $)", es: "Stripe — Tarjeta intl. + Conversión (5.4% + $0.30)", fr: "Stripe — Carte intl. + Conversion (5,4% + 0,30 $)" } },
          stripe_ach: { pct: 0.008, flat: 0.00, cap: 5.00, label: { en: "Stripe — ACH Direct Debit (0.8%, $5.00 cap)", zh: "Stripe — ACH 银行直接扣款（0.8%，$5.00 封顶）", ja: "Stripe — ACH 口座振替（0.8%、上限 $5.00）", de: "Stripe — ACH Lastschrift (0,8%, max. 5,00 $)", es: "Stripe — Débito directo ACH (0.8%, tope $5.00)", fr: "Stripe — Prélèvement ACH (0,8%, plafond 5,00 $)" } },
          paypal_checkout: { pct: 0.0349, flat: 0.49, cap: Infinity, label: { en: "PayPal — Checkout / Venmo US (3.49% + $0.49)", zh: "PayPal — Checkout / Venmo 美区（3.49% + $0.49）", ja: "PayPal — Checkout / Venmo 米国（3.49% + $0.49）", de: "PayPal — Checkout / Venmo US (3,49% + 0,49 $)", es: "PayPal — Checkout / Venmo EE.UU. (3.49% + $0.49)", fr: "PayPal — Checkout / Venmo US (3,49% + 0,49 $)" } },
          paypal_card: { pct: 0.0299, flat: 0.49, cap: Infinity, label: { en: "PayPal — Standard Card / Invoice US (2.99% + $0.49)", zh: "PayPal — 标准银行卡 / 账单美区（2.99% + $0.49）", ja: "PayPal — 標準カード / 請求書 米国（2.99% + $0.49）", de: "PayPal — Standardkarte / Rechnung US (2,99% + 0,49 $)", es: "PayPal — Tarjeta estándar / Factura EE.UU. (2.99% + $0.49)", fr: "PayPal — Carte standard / Facture US (2,99% + 0,49 $)" } },
          paypal_intl: { pct: 0.0499, flat: 0.49, cap: Infinity, label: { en: "PayPal — International Checkout (+1.5% → 4.99% + $0.49)", zh: "PayPal — 国际收款 Checkout（+1.5% → 4.99% + $0.49）", ja: "PayPal — 国際決済 Checkout（+1.5% → 4.99% + $0.49）", de: "PayPal — International Checkout (+1,5% → 4,99% + 0,49 $)", es: "PayPal — Checkout internacional (+1.5% → 4.99% + $0.49)", fr: "PayPal — Checkout international (+1,5% → 4,99% + 0,49 $)" } },
        },
      },
    };

    // Built-in verified demo games for instant 1-click preview & offline fallback
    const DEMO_STEAM_GAMES = {
      "2379780": {
        ok: true, appid: "2379780", name: "Balatro", isFree: false, comingSoon: false,
        releaseDate: "Feb 20, 2024",
        headerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2379780/header.jpg",
        usPriceUsd: 14.99, currentSaleDiscount: 0, estimatedRegionalDiscount: 24,
        steamReviews: 118500, positivePct: 97,
        regionalPrices: { US: { formatted: "$14.99" }, EU: { formatted: "13,99€" }, CN: { formatted: "¥54" }, BR: { formatted: "R$ 44,99" } },
      },
      "2358720": {
        ok: true, appid: "2358720", name: "Black Myth: Wukong", isFree: false, comingSoon: false,
        releaseDate: "Aug 19, 2024",
        headerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2358720/header.jpg",
        usPriceUsd: 59.99, currentSaleDiscount: 0, estimatedRegionalDiscount: 31,
        steamReviews: 825000, positivePct: 96,
        regionalPrices: { US: { formatted: "$59.99" }, EU: { formatted: "59,99€" }, CN: { formatted: "¥268" }, BR: { formatted: "R$ 229,99" } },
      },
      "367520": {
        ok: true, appid: "367520", name: "Hollow Knight", isFree: false, comingSoon: false,
        releaseDate: "Feb 24, 2017",
        headerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/header.jpg",
        usPriceUsd: 14.99, currentSaleDiscount: 0, estimatedRegionalDiscount: 28,
        steamReviews: 365000, positivePct: 97,
        regionalPrices: { US: { formatted: "$14.99" }, EU: { formatted: "14,79€" }, CN: { formatted: "¥58" }, BR: { formatted: "R$ 46,99" } },
      },
      "413150": {
        ok: true, appid: "413150", name: "Stardew Valley", isFree: false, comingSoon: false,
        releaseDate: "Feb 26, 2016",
        headerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/413150/header.jpg",
        usPriceUsd: 14.99, currentSaleDiscount: 0, estimatedRegionalDiscount: 30,
        steamReviews: 695000, positivePct: 98,
        regionalPrices: { US: { formatted: "$14.99" }, EU: { formatted: "13,99€" }, CN: { formatted: "¥48" }, BR: { formatted: "R$ 24,99" } },
      },
      "730": {
        ok: true, appid: "730", name: "Counter-Strike 2", isFree: true, comingSoon: false,
        releaseDate: "Aug 21, 2012",
        headerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/header.jpg",
        usPriceUsd: 0, currentSaleDiscount: 0, estimatedRegionalDiscount: 0,
        steamReviews: 8500000, positivePct: 87,
        regionalPrices: {},
      },
    };

    // =========================================================================
    // 2. COMPLETE 6-LANGUAGE TRANSLATION DICTIONARY (EN / ZH / JA / DE / ES / FR)
    // =========================================================================
    const I18N = {
      en: {
        heroTitle: "See what you actually keep after platform fees & taxes.",
        heroSubtitle: "Real net payout waterfalls across 17 creator, e-commerce & freelance platforms — Steam, Amazon FBA, TikTok Shop, Etsy, Upwork, Stripe & more.",
        verifiedLabel: "Rates verified " + LAST_VERIFIED,
        shareBtn: "Share Link",
        shareCopied: "Shareable calculation link copied!",
        reportRate: "Report Rate",
        simpleMode: "Simple",
        advancedMode: "Advanced",
        expandAdv: "Show Advanced Options (Regions, Taxes & FX)",
        collapseAdv: "Hide Advanced Options",
        resultTitle: "Real Net Payout Breakdown",
        resetBtn: "Reset",
        kpiNet: "Net Payout",
        kpiKeep: "Keep Rate",
        kpiDeduct: "Total Deductions",
        ofGross: "of list gross",
        perUnit: "/ unit",
        legNet: "Net Profit",
        legCost: "Your Costs",
        legFee: "Platform Fees",
        legTax: "Tax / Refund / FX",
        mobDetails: "Details ↑",
        steamImportHeading: "Paste Steam Store URL or AppID (Instant Revenue Estimator)",
        steamImportBadge: "Public Steam Data + Boxleiter Model",
        steamFetchBtn: "Fetch Game",
        steamFetching: "Fetching...",
        demoLabel: "Try:",
        steamErrInvalid: "Enter a valid Steam URL (e.g., store.steampowered.com/app/2379780) or numeric AppID.",
        steamErrOffline: "Live Steam lookup works on nettakecalc.com (Cloudflare Pages). Loaded built-in estimate or switch to a demo pill above.",
        steamErrNotFound: "Could not load that Steam AppID right now. Verify the AppID or enter price & units manually below.",
        steamF2pWarn: "Free-to-Play game detected. Boxleiter unit pricing only applies to paid buy-to-play titles — enter custom revenue manually below if modeling microtransactions.",
        steamSoonWarn: "Coming Soon title detected. Loaded game details — enter your planned launch price and target sales below.",
        steamReviewsLbl: "Steam-purchased reviews",
        steamMultLbl: "Boxleiter Multiplier (x)",
        steamMultTip: "Estimated copies sold per Steam-purchased review. Typical indie games fall between 25x and 40x.",
        steamPromoLbl: "Avg Historical Sale Discount (%)",
        steamPromoTip: "Average discount across launch, seasonal sales, and full-price purchases.",
        steamApplyEst: "Using Boxleiter estimate",
        // Inputs
        usPrice: "US List Price ($)",
        unitsSold: "Units Sold",
        taxResidency: "Developer Tax Residency (W-8BEN)",
        taxResTip: "US copyright royalty withholding applies ONLY to the US-buyer share of your net payout.",
        regionMix: "4-Region Sales Mix (Auto-Normalizes to 100%)",
        regUs: "US", regEu: "EU / UK", regCn: "CN / APAC", regRow: "LATAM / ROW",
        regDiscount: "Blended Regional Discount (%)",
        vatRate: "Blended VAT / GST (%)",
        refundRate: "Refund Rate (%)",
        chargebackRate: "Chargeback Rate (%)",
        fxSpread: "Bank Wire / FX Loss (%)",
        steamDirectOk: "Steam Direct $100 fee recouped (Adjusted Gross ≥ $1,000).",
        steamDirectWait: "Note: $100 Steam Direct fee is recouped once Adjusted Gross reaches $1,000.",
        w8SaveTip: "W-8BEN Tax Alert: Filing your local TIN under a 0% US tax treaty would save you",
        // Etsy
        etsyPrice: "Item Price ($)",
        etsyShipBuyer: "Shipping Buyer Pays ($)",
        etsyCost: "Item Cost / COGS ($)",
        etsyShipLabel: "Shipping Label Cost ($)",
        etsyCountry: "Shop Country (Bank Account)",
        etsyQty: "Orders Count",
        etsyOffsite: "Offsite Ads Attribution",
        etsyOffNone: "None (0%)",
        etsyOff15: "Standard (<$10k/yr: 15%, $100 cap)",
        etsyOff12: "Mandatory (≥$10k/yr: 12%, $100 cap)",
        etsyConv: "Currency Conversion (+2.5% if bank currency differs)",
        etsyVatOnFees: "Include VAT on Seller Fees (non-VAT-registered EU/UK)",
        etsyBuyerTax: "Buyer Sales Tax % (processing fee base)",
        etsyAdBudget: "Etsy Ads Spend ($ total)",
        etsyTargetProfit: "Reverse Pricing: Target Profit / Order ($)",
        etsyTargetHint: "Required Item Price to hit target profit:",
        etsyOrderNote: "Per-order assumption: each order is modeled as 1 unit ($0.20 listing + 1 flat payment fee per order).",
        // Roblox
        rbxAmount: "Earned Robux to Cash Out",
        rbxTier: "DevEx Rate Tier",
        rbxStd: "Standard DevEx ($0.0038 / Robux)",
        rbxLeg: "Legacy Rate Comparison ($0.0035 / Robux)",
        rbx18: "Eligible High-Tier Reference ($0.0054 / Robux)",
        rbxTeamSplit: "Your Team Share (%)",
        rbxMinWarn: "Minimum DevEx cash-out threshold is 30,000 earned Robux.",
        rbxCompareTitle: "Side-by-Side DevEx Rate Comparison",
        // Gumroad
        gumPrice: "Product Price ($)",
        gumSales: "Monthly Sales",
        gumChannel: "Sales Channel",
        gumDirect: "Direct Sale (10% + $0.50)",
        gumDirectHigh: "Direct >$20k Tier Reference (5% + $0.50)",
        gumDiscover: "Gumroad Discover Marketplace (30%)",
        gumOwn: "Own Stripe Checkout Comparison (2.9% + $0.30)",
        gumCard: "Include Card/PayPal Processing (2.9% + $0.30)",
        // Whop
        whopPrice: "Offer Price ($)",
        whopSales: "Sales Count",
        whopPlan: "Whop Platform Fee Tier",
        whopZero: "Direct Checkout (0% Platform Fee)",
        whopMarket: "Whop Marketplace / Discover (3% Fee)",
        whopIntl: "International Card Surcharge (+1.5%)",
        whopTaxAddon: "Automated Tax Filing Add-on (+0.5%)",
        whopAff: "Affiliate Commission (%)",
        // Patreon
        patPrice: "Monthly Tier Price ($)",
        patMembers: "Paid Members",
        patPlan: "Creator Plan",
        patStd: "Standard (10%)",
        patLegPro: "Legacy Pro (8%)",
        patMerch: "Pro + Merch (11%)",
        patFounders: "Legacy Founders (5%)",
        patIos: "Apple iOS In-App Purchase (+30% Apple cut)",
        // Waterfall labels
        wfGross: "Gross List Revenue",
        wfRegDisc: "Regional Pricing Discount",
        wfPromoDisc: "Avg Sale / Promo Discount",
        wfActualPaid: "Customer Paid Gross",
        wfVat: "VAT / Sales Tax (Pre-Split)",
        wfRefund: "Refunds",
        wfChargeback: "Chargebacks",
        wfAdjGross: "Adjusted Gross Revenue",
        wfValveCut: "Steam Tiered Cut",
        wfW8: "US W-8BEN Withholding (US Share Only)",
        wfFx: "Cross-Border FX / Wire Loss",
        wfNet: "Estimated Net Payout",
        wfOrderRev: "Total Order Revenue",
        wfCogs: "Your Item & Label Costs",
        wfListing: "Listing Fees ($0.20/order)",
        wfTrans: "Transaction Fee (6.5%)",
        wfProc: "Payment Processing",
        wfRegFee: "Regulatory Operating Fee",
        wfOffsite: "Offsite Ads ($100/order cap)",
        wfConv: "Currency Conversion (2.5%)",
        wfVatFees: "VAT on Seller Fees",
        wfAds: "Etsy Ads Spend",
        wfPlatFee: "Platform Fee",
        wfIosFee: "Apple iOS App Store Cut (30%)",
        wfAffFee: "Affiliate Payout",
        wfTeamCut: "Team Partner Split",
        // Reference & Guide & FAQ
        refTitle: "2027 Platform Fee Reference Table",
        refSubtitle: "All figures below are dynamically synced from NetTake's centralized fee table (verified " + LAST_VERIFIED + ").",
        thPlat: "Platform", thBase: "Base Platform Cut", thPay: "Payment Processing", thExtra: "Key Hidden Deductions",
        guideTitle: "Why Your Real Payout Is Lower Than the Headline Rate",
        guideIntro: "Headline fees only tell half the story. Cross-border creators lose 15%–30% more to three invisible layers:",
        guides: [
          { t: "1. Tax-Inclusive Regional VAT", d: "In the EU, UK, and Japan, store prices include 10%–22% VAT. Platforms remit VAT first before applying their percentage split." },
          { t: "2. US W-8BEN Royalty Withholding", d: "Non-US Steam developers without a tax treaty or TIN lose 30% on US sales (~34% of global traffic). Entering a treaty TIN drops it to 0%–10%." },
          { t: "3. Regulatory Fees & FX Spread", d: "Etsy charges 0.05%–1.97% regulatory fees in 9+ countries plus 2.5% currency conversion, while bank wires add another 1%–3% spread." },
        ],
        faqTitle: "Frequently Asked Questions",
        faqs: [
          { q: "How accurate is the Steam URL revenue estimator?", a: "Valve does not publish exact unit sales. NetTake fetches public regional store prices and Steam-purchased review counts, then applies the adjustable Boxleiter multiplier (typically 25x–40x) and historical sale discount so you can model realistic ranges or override with your own exact units." },
          { q: "Does W-8BEN 30% withholding apply to all worldwide Steam sales?", a: "No. US royalty withholding only applies to sales made to US buyers (modeled using your US regional mix slider, default ~35%). Sales to EU, China, or other countries are not subject to IRS withholding." },
          { q: "Does Etsy charge its 6.5% transaction fee on shipping?", a: "Yes. Etsy's 6.5% transaction fee, payment processing fee, and regulatory operating fee all apply to the item price plus shipping charged to the buyer." },
          { q: "Are my inputs saved or sent to any server?", a: "No. All financial calculations run 100% locally in your browser. Only optional Steam AppID lookups hit our public metadata proxy." },
        ],
        footerTagline: "Transparent Creator & Seller Net Payout Calculators",
        footAbout: "About", footContact: "Contact", footReport: "Report Outdated Rate", footPrivacy: "Privacy Policy", footTerms: "Terms of Service",
        footerDisclaimer: "Independent estimation tool. Not affiliated with Valve Corporation (Steam), Etsy, Inc., Roblox Corporation, Gumroad, Whop, or Patreon. Estimates only — not tax or legal advice. © 2026–2027 NetTake (nettakecalc.com).",
      },
      zh: {
        heroTitle: "算清扣除抽成、税费与汇损后，你真正到手多少钱。",
        heroSubtitle: "专为 Steam、Etsy、Roblox DevEx、Gumroad、Whop 与 Patreon 打造的 2027 跨境净收入瀑布流计算器——精准覆盖地区定价、VAT、W-8BEN 预提税与各国监管运营费。",
        verifiedLabel: "费率核验日期 " + LAST_VERIFIED,
        shareBtn: "分享链接",
        shareCopied: "已复制带当前测算参数的分享链接！",
        reportRate: "反馈过时费率",
        simpleMode: "简洁模式",
        advancedMode: "专业模式",
        expandAdv: "展开高级选项（地区分布 / 税费 / 汇损）",
        collapseAdv: "收起高级选项",
        resultTitle: "真实到手净收入明细",
        resetBtn: "重置",
        kpiNet: "预计净到手",
        kpiKeep: "实际到手率",
        kpiDeduct: "总扣除费用",
        ofGross: "占标价总额",
        perUnit: "/ 份",
        legNet: "净到手利润",
        legCost: "商品/运费成本",
        legFee: "平台抽成/支付费",
        legTax: "税费/退款/汇损",
        mobDetails: "查看明细 ↑",
        steamImportHeading: "粘贴 Steam 商店链接或 AppID（3 秒估算真实净收入）",
        steamImportBadge: "Steam 公开数据 + Boxleiter 评论乘数法",
        steamFetchBtn: "一键导入",
        steamFetching: "读取中...",
        demoLabel: "快捷演示：",
        steamErrInvalid: "请输入有效的 Steam 商店链接（如 store.steampowered.com/app/2379780）或纯数字 AppID。",
        steamErrOffline: "实时查询需部署在 nettakecalc.com（Cloudflare Pages）运行；可点击上方快捷演示标签体验。",
        steamErrNotFound: "暂时无法读取该 Steam AppID，请检查编号或在下方手动填写售价与销量。",
        steamF2pWarn: "检测到免费游玩（Free-to-Play）游戏。评论乘数估算仅适用于买断制付费游戏，内购游戏请在下方手动输入测算。",
        steamSoonWarn: "检测到尚未发售（Coming Soon）游戏。已载入基础信息，请在下方填入计划售价与目标销量。",
        steamReviewsLbl: "Steam 直购评论数",
        steamMultLbl: "Boxleiter 评论乘数 (倍)",
        steamMultTip: "每 1 条 Steam 直购评论对应的预估销量，近年独立游戏常见区间为 25～40 倍。",
        steamPromoLbl: "历史平均促销折扣 (%)",
        steamPromoTip: "结合首发折扣与夏促/冬促打折后的全周期平均降价幅度。",
        steamApplyEst: "当前按评论乘数估算销量",
        usPrice: "美区标价 ($)",
        unitsSold: "销量（份）",
        taxResidency: "开发者税务居民地（W-8BEN）",
        taxResTip: "美国版权预提税仅对「美国买家贡献的净收入」征收，不会对全球销量全部扣税。",
        regionMix: "四大区销量配比（拖动任一滑块自动归一为 100%）",
        regUs: "美区", regEu: "欧/英区", regCn: "中/亚太区", regRow: "拉美/其他",
        regDiscount: "全球地区定价综合折扣 (%)",
        vatRate: "全球综合 VAT 增值税 (%)",
        refundRate: "退款率 (%)",
        chargebackRate: "拒付/坏账率 (%)",
        fxSpread: "电汇/结汇汇损 (%)",
        steamDirectOk: "已满足调整后总收入 ≥ $1,000，Steam Direct $100 押金将自动退还。",
        steamDirectWait: "提示：Steam Direct $100 发行费需在调整后总收入满 $1,000 后返还。",
        w8SaveTip: "W-8BEN 节税提示：如能适用 0% 中美/协定免税或准确填报当地税号 TIN，可立省",
        etsyPrice: "商品售价 ($)",
        etsyShipBuyer: "向买家收取的运费 ($)",
        etsyCost: "商品成本 / 物料 ($)",
        etsyShipLabel: "实际发货面单成本 ($)",
        etsyCountry: "店铺所在国家（收款银行地）",
        etsyQty: "订单数量",
        etsyOffsite: "站外广告（Offsite Ads）",
        etsyOffNone: "无站外广告 (0%)",
        etsyOff15: "年销<$1万标准费率 (15%，单笔封顶$100)",
        etsyOff12: "年销≥$1万强制费率 (12%，单笔封顶$100)",
        etsyConv: "货币兑换费（+2.5%，标价与银行币种不同时收取）",
        etsyVatOnFees: "计入卖家手续费增值税（EU/UK 未登记 VAT 卖家）",
        etsyBuyerTax: "买家消费税率 %（计入支付手续费基数）",
        etsyAdBudget: "站内 Etsy Ads 广告支出 ($ 总额)",
        etsyTargetProfit: "倒推定价：单笔目标净利润 ($)",
        etsyTargetHint: "达成目标利润所需的建议售价：",
        etsyOrderNote: "单笔假设说明：按每笔订单 1 件商品估算（每单收 $0.20 刊登费及 1 次固定支付手续费）。",
        rbxAmount: "计划提现的合格 Robux 数量",
        rbxTier: "DevEx 兑换汇率档位",
        rbxStd: "最新标准 DevEx 汇率 ($0.0038 / Robux)",
        rbxLeg: "旧版汇率对比 ($0.0035 / Robux)",
        rbx18: "高阶参考档位对比 ($0.0054 / Robux)",
        rbxTeamSplit: "个人/团队分成占比 (%)",
        rbxMinWarn: "提示：Roblox DevEx 最低提现门槛为 30,000 合格 Robux。",
        rbxCompareTitle: "三档 DevEx 汇率横向对比",
        gumPrice: "数字商品售价 ($)",
        gumSales: "月销量（笔）",
        gumChannel: "销售渠道",
        gumDirect: "直销链接 (10% + $0.50)",
        gumDirectHigh: "高销量档位参考 (5% + $0.50)",
        gumDiscover: "Gumroad Discover 发现页 (30%)",
        gumOwn: "自建 Stripe 收款对比 (2.9% + $0.30)",
        gumCard: "计入卡组织/PayPal 支付费 (2.9% + $0.30)",
        whopPrice: "产品定价 ($)",
        whopSales: "成交笔数",
        whopPlan: "Whop 平台费方案",
        whopZero: "直销收银台 (0% 平台基础费)",
        whopMarket: "Whop 市场引流 (3% 平台费)",
        whopIntl: "国际卡附加费 (+1.5%)",
        whopTaxAddon: "自动税务申报插件 (+0.5%)",
        whopAff: "联盟分销佣金 (%)",
        patPrice: "会员月费 ($)",
        patMembers: "付费会员人数",
        patPlan: "创作者套餐",
        patStd: "标准方案 (10%)",
        patLegPro: "老版 Pro (8%)",
        patMerch: "Pro + 周边 (11%)",
        patFounders: "创始老账号 (5%)",
        patIos: "苹果 iOS 应用内购 (+30% 苹果抽成)",
        wfGross: "标价总流水",
        wfRegDisc: "低价区定价折扣",
        wfPromoDisc: "历史平均促销折扣",
        wfActualPaid: "玩家实际支付总额",
        wfVat: "VAT 增值税（分成前扣除）",
        wfRefund: "玩家退款",
        wfChargeback: "拒付/欺诈扣款",
        wfAdjGross: "调整后总收入（Valve 分成基数）",
        wfValveCut: "Steam 阶梯抽成",
        wfW8: "美国 W-8BEN 预提税（仅美区部分）",
        wfFx: "跨境结汇/电汇损耗",
        wfNet: "预计最终到手净收入",
        wfOrderRev: "订单总收入（含买家运费）",
        wfCogs: "你的商品与实际发货成本",
        wfListing: "刊登费 ($0.20/单)",
        wfTrans: "交易佣金 (6.5%)",
        wfProc: "支付处理手续费",
        wfRegFee: "各国监管运营费",
        wfOffsite: "站外广告费（单笔$100封顶）",
        wfConv: "货币兑换费 (2.5%)",
        wfVatFees: "平台手续费增值税",
        wfAds: "站内广告支出",
        wfPlatFee: "平台抽成",
        wfIosFee: "苹果 iOS 内购抽成 (30%)",
        wfAffFee: "联盟推广佣金",
        wfTeamCut: "团队协作者分成",
        refTitle: "2027 主流平台费率速查表",
        refSubtitle: "以下数据全部自动同步自 NetTake 顶层集中配置表（核验日期：" + LAST_VERIFIED + "）。",
        thPlat: "平台", thBase: "基础平台抽成", thPay: "支付处理费", thExtra: "核心隐性扣费项",
        guideTitle: "为什么实际到手远低于平台宣传的抽成比例？",
        guideIntro: "平台广告只写名义抽成，但跨境出海创作者通常还会被下面 3 层隐形费用切走 15%～30%：",
        guides: [
          { t: "1. 含税区的税前 VAT", d: "欧盟、英国和日本等地区定价自带 10%～22% 增值税，平台会先扣税上缴，再按剩余金额跟你分成。" },
          { t: "2. 美国 W-8BEN 版权预提税", d: "非美国 Steam 开发者若未正确提交税号 TIN 或无税务协定，美国玩家贡献的收入会被直接预扣 30%（中国大陆有协定可降至 10%）。" },
          { t: "3. 监管运营费与跨境汇损", d: "Etsy 对英/法/意/西/加等多国加收 0.05%～1.97% 监管运营费及 2.5% 换汇费，叠加银行电汇结汇再损 1%～3%。" },
        ],
        faqTitle: "常见问题解答",
        faqs: [
          { q: "粘贴 Steam 链接估算收入准不准？", a: "Valve 从不公开游戏真实销量。NetTake 读取公开的多国定价与 Steam 直购评论数，再结合行业通行的 Boxleiter 评论乘数（25～40 倍）与历史折扣进行估算；开发者也可一键改成自己后台的真实销量来精算。" },
          { q: "W-8BEN 预提税是按全球收入扣，还是只扣美国玩家部分？", a: "仅针对美国买家的那部分净收入征收（默认约占全球 35%，可在高级模式调整）。欧盟、中国等其他地区买家的销量不受美国 IRS 预提税影响。" },
          { q: "Etsy 向买家收的运费也会被抽 6.5% 佣金吗？", a: "是的。Etsy 的 6.5% 交易费、支付处理费和监管运营费全部以「商品售价 + 买家支付运费」之和为基数计算。" },
          { q: "我输入的财务数字会被网站保存吗？", a: "不会。所有计算 100% 在你的浏览器本地完成，网站没有账号和数据库，也不会存储你的任何财务数据。" },
        ],
        footerTagline: "透明的跨境创作者与卖家真实净收入计算器",
        footAbout: "关于我们", footContact: "联系我们", footReport: "报告过时费率", footPrivacy: "隐私政策", footTerms: "服务条款",
        footerDisclaimer: "独立财务估算工具，与 Valve (Steam)、Etsy、Roblox、Gumroad、Whop 或 Patreon 均无官方关联。测算结果仅供参考，不构成税务或法律建议。© 2026–2027 NetTake (nettakecalc.com)。",
      },
      ja: {
        heroTitle: "手数料・税金・為替コスト控除後の「本当の手取り額」を算出。",
        heroSubtitle: "Steam、Etsy、Roblox DevEx、Gumroad、Whop、Patreon に対応した 2027 年版ネット収益計算ツール。地域別価格、VAT、W-8BEN 源泉税、規制運営費まで一目で可視化。",
        verifiedLabel: "料率確認日 " + LAST_VERIFIED,
        shareBtn: "URLを共有",
        shareCopied: "計算結果の共有リンクをコピーしました！",
        reportRate: "料率変更を報告",
        simpleMode: "かんたん",
        advancedMode: "詳細設定",
        expandAdv: "詳細オプションを表示（地域配分・税金・為替）",
        collapseAdv: "詳細オプションを閉じる",
        resultTitle: "実質手取り額の内訳",
        resetBtn: "リセット",
        kpiNet: "最終手取り額",
        kpiKeep: "実質手取り率",
        kpiDeduct: "控除合計",
        ofGross: "定価売上比",
        perUnit: "/ 本",
        legNet: "純利益",
        legCost: "原価・送料",
        legFee: "プラットフォーム手数料",
        legTax: "税・返金・為替",
        mobDetails: "内訳を見る ↑",
        steamImportHeading: "Steam ストアURL または AppID から収益を自動試算",
        steamImportBadge: "Steam公開データ + Boxleiter法",
        steamFetchBtn: "取得する",
        steamFetching: "取得中...",
        demoLabel: "サンプル：",
        steamErrInvalid: "有効な Steam ストア URL または数字の AppID を入力してください。",
        steamErrOffline: "リアルタイム取得は nettakecalc.com 上で動作します。上のサンプルでお試しください。",
        steamErrNotFound: "指定の AppID を取得できませんでした。番号を確認するか下で手動入力してください。",
        steamF2pWarn: "基本プレイ無料（F2P）タイトルです。Boxleiter 試算は買い切り型タイトル専用です。",
        steamSoonWarn: "発売前タイトルです。予定価格と目標販売本数を下に入力してください。",
        steamReviewsLbl: "Steam直接購入レビュー数",
        steamMultLbl: "Boxleiter 乗数 (倍)",
        steamMultTip: "レビュー1件あたりの推定販売本数。一般的なインディーゲームは 25〜40倍です。",
        steamPromoLbl: "平均セール割引率 (%)",
        steamPromoTip: "ローンチ割引や大型セールを含めた通算平均割引率。",
        steamApplyEst: "Boxleiter 推定販売本数を使用中",
        usPrice: "米国定価 ($)",
        unitsSold: "販売本数",
        taxResidency: "居住国（W-8BEN 源泉税）",
        taxResTip: "米国ロイヤリティ源泉税は米国購入者分の売上のみに適用されます（日米租税条約は0%）。",
        regionMix: "4地域販売比率（自動で合計100%に正規化）",
        regUs: "米国", regEu: "欧州/英国", regCn: "中国/APAC", regRow: "中南米/他",
        regDiscount: "地域別価格ディスカウント (%)",
        vatRate: "加重平均 VAT / 消費税 (%)",
        refundRate: "返金率 (%)",
        chargebackRate: "チャージバック率 (%)",
        fxSpread: "海外送金・為替スプレッド (%)",
        steamDirectOk: "調整後売上 $1,000 以上：Steam Direct 登録料 $100 は返還対象です。",
        steamDirectWait: "補足：Steam Direct $100 は調整後売上が $1,000 に達すると返還されます。",
        w8SaveTip: "W-8BEN 節税効果：0% 租税条約（日本など）の適用により節約できる金額：",
        etsyPrice: "商品価格 ($)",
        etsyShipBuyer: "購入者負担送料 ($)",
        etsyCost: "商品原価 ($)",
        etsyShipLabel: "実費送料ラベル ($)",
        etsyCountry: "ショップ所在国（口座国）",
        etsyQty: "注文件数",
        etsyOffsite: "オフサイト広告",
        etsyOffNone: "なし (0%)",
        etsyOff15: "年商$1万未満 (15% / 上限$100)",
        etsyOff12: "年商$1万以上 (12% / 上限$100)",
        etsyConv: "通貨換算手数料 (+2.5%)",
        etsyVatOnFees: "セラー手数料への VAT を含める",
        etsyBuyerTax: "購入者売上税 %（決済手数料対象）",
        etsyAdBudget: "Etsy 広告費 ($ 合計)",
        etsyTargetProfit: "逆算：1注文あたりの目標利益 ($)",
        etsyTargetHint: "目標利益を達成するための必要価格：",
        etsyOrderNote: "前提：1注文＝1商品として計算（出品料 $0.20 + 固定決済手数料を1注文ごと計上）。",
        rbxAmount: "換金する Robux 数量",
        rbxTier: "DevEx レート区分",
        rbxStd: "標準 DevEx レート ($0.0038 / Robux)",
        rbxLeg: "旧レート比較 ($0.0035 / Robux)",
        rbx18: "高単価参考比較 ($0.0054 / Robux)",
        rbxTeamSplit: "あなたの取り分 (%)",
        rbxMinWarn: "DevEx 最低換金ラインは 30,000 Robux です。",
        rbxCompareTitle: "DevEx レート比較",
        gumPrice: "商品価格 ($)",
        gumSales: "月間販売数",
        gumChannel: "販売チャネル",
        gumDirect: "直接販売 (10% + $0.50)",
        gumDirectHigh: "$20k超ティア参考 (5% + $0.50)",
        gumDiscover: "Gumroad Discover (30%)",
        gumOwn: "自社 Stripe 決済比較 (2.9% + $0.30)",
        gumCard: "カード/PayPal 決済手数料を含める (2.9% + $0.30)",
        whopPrice: "販売価格 ($)",
        whopSales: "販売件数",
        whopPlan: "Whop 手数料プラン",
        whopZero: "ダイレクト決済 (0% 基本手数料)",
        whopMarket: "マーケットプレイス経由 (3%)",
        whopIntl: "国際カード追加手数料 (+1.5%)",
        whopTaxAddon: "自動税務申告アドオン (+0.5%)",
        whopAff: "アフィリエイト報酬 (%)",
        patPrice: "月額プラン価格 ($)",
        patMembers: "有料メンバー数",
        patPlan: "クリエイタープラン",
        patStd: "スタンダード (10%)",
        patLegPro: "旧 Pro (8%)",
        patMerch: "Pro + グッズ (11%)",
        patFounders: "旧 Founders (5%)",
        patIos: "Apple iOS アプリ内課金 (+30% Apple手数料)",
        wfGross: "定価総売上",
        wfRegDisc: "地域別価格ディスカウント",
        wfPromoDisc: "平均セール割引",
        wfActualPaid: "購入者実支払額",
        wfVat: "VAT / 売上税（分配前控除）",
        wfRefund: "返金",
        wfChargeback: "チャージバック",
        wfAdjGross: "調整後総売上",
        wfValveCut: "Steam 段階的手数料",
        wfW8: "米国 W-8BEN 源泉税（米国分のみ）",
        wfFx: "海外送金・為替コスト",
        wfNet: "推定最終手取り額",
        wfOrderRev: "注文総売上",
        wfCogs: "原価・実費送料",
        wfListing: "出品手数料 ($0.20/件)",
        wfTrans: "取引手数料 (6.5%)",
        wfProc: "決済処理手数料",
        wfRegFee: "規制運営手数料",
        wfOffsite: "オフサイト広告（上限$100/件）",
        wfConv: "通貨換算手数料 (2.5%)",
        wfVatFees: "手数料に対する VAT",
        wfAds: "Etsy 広告費",
        wfPlatFee: "プラットフォーム手数料",
        wfIosFee: "Apple iOS 手数料 (30%)",
        wfAffFee: "アフィリエイト支払",
        wfTeamCut: "チーム分配",
        refTitle: "2027 主要プラットフォーム手数料早見表",
        refSubtitle: "NetTake の一元管理設定テーブルと自動同期されています（確認日：" + LAST_VERIFIED + "）。",
        thPlat: "プラットフォーム", thBase: "基本手数料", thPay: "決済手数料", thExtra: "主な追加・隠れ控除",
        guideTitle: "なぜ実際の手取りは名目手数料より低くなるのか？",
        guideIntro: "表面上の手数料率に加え、クロスボーダー取引では主に3つの層でさらに 15%〜30% が差し引かれます。",
        guides: [
          { t: "1. 内税方式の VAT / 消費税", d: "欧州・英国・日本などの内税地域では、プラットフォーム分配前にまず税金が差し引かれます。" },
          { t: "2. 米国 W-8BEN 源泉徴収", d: "租税条約や TIN の届出を行わない場合、米国売上分に対して 30% が源泉徴収されます（日本の場合は届出で 0%）。" },
          { t: "3. 規制運営費と為替スプレッド", d: "Etsy の各国規制運営費や 2.5% 通貨換算費に加え、銀行着金時の為替差損が利益を圧迫します。" },
        ],
        faqTitle: "よくある質問",
        faqs: [
          { q: "Steam URL 収益試算の精度はどの程度ですか？", a: "Valve は実売数を公開していないため、公開価格・Steam直接購入レビュー数と Boxleiter 乗数（25〜40倍）に基づく推定値です。開発者ご自身の実売数を直接入力して精算することも可能です。" },
          { q: "W-8BEN 源泉税は全世界の売上に掛かりますか？", a: "いいえ。米国購入者分の売上にのみ適用されます。" },
          { q: "Etsy の送料にも 6.5% の取引手数料が掛かりますか？", a: "はい。商品価格と購入者負担送料の合計に対して取引手数料・決済手数料が課金されます。" },
          { q: "入力した数値はサーバーに保存されますか？", a: "いいえ。計算はすべてブラウザ内で完結し、データベースへ保存されません。" },
        ],
        footerTagline: "クリエイター・セラー向け透明な実質手取り計算ツール",
        footAbout: "運営情報", footContact: "お問い合わせ", footReport: "料率変更の報告", footPrivacy: "プライバシーポリシー", footTerms: "利用規約",
        footerDisclaimer: "独立した試算ツールであり、Valve、Etsy、Roblox、Gumroad、Whop、Patreon と提携していません。税務・法務助言ではありません。© 2026–2027 NetTake (nettakecalc.com).",
      },
      de: {
        heroTitle: "Sehen Sie, was nach Gebühren, Steuern & Wechselkurs wirklich übrig bleibt.",
        heroSubtitle: "Transparente Netto-Auszahlungsrechner für Steam, Etsy, Roblox DevEx, Gumroad, Whop & Patreon (Stand 2027) inkl. regionaler Preise, MwSt., W-8BEN & regulatorischer Gebühren.",
        verifiedLabel: "Geprüft am " + LAST_VERIFIED,
        shareBtn: "Link teilen",
        shareCopied: "Link mit aktuellen Eingaben kopiert!",
        reportRate: "Gebühr melden",
        simpleMode: "Einfach",
        advancedMode: "Erweitert",
        expandAdv: "Erweiterte Optionen (Regionen, Steuern & FX)",
        collapseAdv: "Erweiterte Optionen ausblenden",
        resultTitle: "Netto-Auszahlung im Detail",
        resetBtn: "Zurücksetzen",
        kpiNet: "Netto-Auszahlung",
        kpiKeep: "Netto-Quote",
        kpiDeduct: "Abzüge gesamt",
        ofGross: "vom Listenpreis",
        perUnit: "/ Stück",
        legNet: "Nettogewinn",
        legCost: "Ihre Kosten",
        legFee: "Plattformgebühren",
        legTax: "Steuer / Retoure / FX",
        mobDetails: "Details ↑",
        steamImportHeading: "Steam-URL oder AppID einfügen (Sofort-Umsatzschätzer)",
        steamImportBadge: "Öffentliche Steam-Daten + Boxleiter",
        steamFetchBtn: "Abrufen",
        steamFetching: "Lädt...",
        demoLabel: "Beispiele:",
        steamErrInvalid: "Bitte eine gültige Steam-URL oder numerische AppID eingeben.",
        steamErrOffline: "Live-Abruf funktioniert auf nettakecalc.com. Nutzen Sie oben ein Beispiel.",
        steamErrNotFound: "Steam-AppID konnte nicht geladen werden. Bitte manuell eingeben.",
        steamF2pWarn: "Free-to-Play-Titel erkannt. Der Boxleiter-Schätzer gilt nur für kostenpflichtige Spiele.",
        steamSoonWarn: "Noch nicht veröffentlicht. Geben Sie unten Ihren geplanten Preis & Verkäufe ein.",
        steamReviewsLbl: "Steam-Direktkauf-Rezensionen",
        steamMultLbl: "Boxleiter-Multiplikator (x)",
        steamMultTip: "Geschätzte Verkäufe pro Rezension (typisch 25x–40x für Indie-Spiele).",
        steamPromoLbl: "Durchschn. Sale-Rabatt (%)",
        steamPromoTip: "Durchschnittlicher Rabatt über Launch und Steam-Sales.",
        steamApplyEst: "Boxleiter-Schätzung aktiv",
        usPrice: "US-Listenpreis ($)",
        unitsSold: "Verkaufte Einheiten",
        taxResidency: "Steueransässigkeit (W-8BEN)",
        taxResTip: "Die US-Quellensteuer gilt nur für den US-Käuferanteil (DE/AT/UK mit TIN = 0%).",
        regionMix: "4-Regionen-Mix (automatisch auf 100% normiert)",
        regUs: "USA", regEu: "EU / UK", regCn: "CN / APAC", regRow: "LATAM / Rest",
        regDiscount: "Regionaler Preisrabatt (%)",
        vatRate: "Durchschn. MwSt./VAT (%)",
        refundRate: "Erstattungsquote (%)",
        chargebackRate: "Chargeback-Quote (%)",
        fxSpread: "Bank- / FX-Verlust (%)",
        steamDirectOk: "Steam Direct Gebühr ($100) erstattungsfähig (Bereinigter Umsatz ≥ $1.000).",
        steamDirectWait: "Hinweis: Die $100 Steam Direct Gebühr wird ab $1.000 bereinigtem Umsatz erstattet.",
        w8SaveTip: "W-8BEN Hinweis: Mit einem 0%-Doppelbesteuerungsabkommen (TIN) sparen Sie",
        etsyPrice: "Artikelpreis ($)",
        etsyShipBuyer: "Versand (Käufer zahlt) ($)",
        etsyCost: "Artikelkosten / COGS ($)",
        etsyShipLabel: "Versandetikett-Kosten ($)",
        etsyCountry: "Shop-Land (Bankkonto)",
        etsyQty: "Bestellungen",
        etsyOffsite: "Offsite Ads",
        etsyOffNone: "Keine (0%)",
        etsyOff15: "Standard (<$10k: 15%, max. $100)",
        etsyOff12: "Pflicht (≥$10k: 12%, max. $100)",
        etsyConv: "Währungsumrechnung (+2,5%)",
        etsyVatOnFees: "MwSt. auf Etsy-Gebühren einrechnen",
        etsyBuyerTax: "Käufer-Steuersatz % (Basis Zahlungsgebühr)",
        etsyAdBudget: "Etsy Ads Ausgaben ($ gesamt)",
        etsyTargetProfit: "Rückwärtsrechnung: Zielgewinn / Auftrag ($)",
        etsyTargetHint: "Erforderlicher Artikelpreis:",
        etsyOrderNote: "Annahme: 1 Artikel pro Bestellung ($0,20 Einstellgebühr + 1 fixe Zahlungsgebühr).",
        rbxAmount: "Verdiente Robux für DevEx",
        rbxTier: "DevEx-Wechselkurs",
        rbxStd: "Standard DevEx ($0,0038 / Robux)",
        rbxLeg: "Alter Kurs Vergleich ($0,0035 / Robux)",
        rbx18: "Referenz-Tarif ($0,0054 / Robux)",
        rbxTeamSplit: "Ihr Team-Anteil (%)",
        rbxMinWarn: "Mindestbetrag für Roblox DevEx beträgt 30.000 Robux.",
        rbxCompareTitle: "DevEx-Kursvergleich",
        gumPrice: "Produktpreis ($)",
        gumSales: "Monatliche Verkäufe",
        gumChannel: "Vertriebskanal",
        gumDirect: "Direktverkauf (10% + $0,50)",
        gumDirectHigh: "Direkt >$20k Referenz (5% + $0,50)",
        gumDiscover: "Gumroad Discover (30%)",
        gumOwn: "Eigener Stripe-Checkout (2,9% + $0,30)",
        gumCard: "Karten-/PayPal-Gebühr einrechnen (2,9% + $0,30)",
        whopPrice: "Angebotspreis ($)",
        whopSales: "Verkäufe",
        whopPlan: "Whop-Gebührenmodell",
        whopZero: "Direkt-Checkout (0% Plattformgebühr)",
        whopMarket: "Whop Marktplatz (3%)",
        whopIntl: "Internationale Karte (+1,5%)",
        whopTaxAddon: "Steuer-Add-on (+0,5%)",
        whopAff: "Affiliate-Provision (%)",
        patPrice: "Monatspreis ($)",
        patMembers: "Zahlende Mitglieder",
        patPlan: "Creator-Plan",
        patStd: "Standard (10%)",
        patLegPro: "Legacy Pro (8%)",
        patMerch: "Pro + Merch (11%)",
        patFounders: "Legacy Founders (5%)",
        patIos: "Apple iOS In-App-Kauf (+30% Apple)",
        wfGross: "Brutto-Listenumsatz",
        wfRegDisc: "Regionaler Preisrabatt",
        wfPromoDisc: "Durchschn. Sale-Rabatt",
        wfActualPaid: "Vom Kunden gezahlt",
        wfVat: "MwSt. / Umsatzsteuer (vor Split)",
        wfRefund: "Rückerstattungen",
        wfChargeback: "Chargebacks",
        wfAdjGross: "Bereinigter Bruttoumsatz",
        wfValveCut: "Steam-Anteil (gestaffelt)",
        wfW8: "US W-8BEN Quellensteuer (nur US-Anteil)",
        wfFx: "FX- / Überweisungsverlust",
        wfNet: "Geschätzte Netto-Auszahlung",
        wfOrderRev: "Gesamtumsatz inkl. Versand",
        wfCogs: "Ihre Waren- & Versandkosten",
        wfListing: "Einstellgebühren ($0,20)",
        wfTrans: "Transaktionsgebühr (6,5%)",
        wfProc: "Zahlungsabwicklung",
        wfRegFee: "Regulatorische Betriebsgebühr",
        wfOffsite: "Offsite Ads (max. $100/Auftrag)",
        wfConv: "Währungsumrechnung (2,5%)",
        wfVatFees: "MwSt. auf Gebühren",
        wfAds: "Etsy Ads Ausgaben",
        wfPlatFee: "Plattformgebühr",
        wfIosFee: "Apple iOS Gebühr (30%)",
        wfAffFee: "Affiliate-Auszahlung",
        wfTeamCut: "Team-Anteil",
        refTitle: "Plattformgebühren-Übersicht 2027",
        refSubtitle: "Dynamisch synchronisiert mit der zentralen NetTake-Gebührentabelle (Stand " + LAST_VERIFIED + ").",
        thPlat: "Plattform", thBase: "Basisgebühr", thPay: "Zahlungsgebühr", thExtra: "Wichtige Zusatzabzüge",
        guideTitle: "Warum die reale Auszahlung deutlich unter dem Werbesatz liegt",
        guideIntro: "Zusätzlich zur Basisprovision reduzieren drei Faktoren Ihre reale Marge um weitere 15%–30%:",
        guides: [
          { t: "1. Inkludierte MwSt. (VAT)", d: "In EU, UK und Japan enthält der Kaufpreis 10%–22% MwSt., die vor dem Revenue-Split abgeführt wird." },
          { t: "2. US W-8BEN Quellensteuer", d: "Ohne Steuer-ID (TIN) behält der IRS 30% auf US-Verkäufe ein. Mit Doppelbesteuerungsabkommen (DE = 0%) entfällt dies." },
          { t: "3. Regulatorische Gebühren & FX", d: "Etsy erhebt Länder-Betriebsgebühren (bis 1,97%) und 2,5% Währungsumrechnung; Banken ziehen weitere 1%–3% ab." },
        ],
        faqTitle: "Häufig gestellte Fragen",
        faqs: [
          { q: "Wie genau ist der Steam-URL-Umsatzschätzer?", a: "Valve veröffentlicht keine exakten Verkaufszahlen. NetTake nutzt öffentliche Preise, Steam-Kauf-Rezensionen und den anpassbaren Boxleiter-Multiplikator (25x–40x) als realistische Planungsgrundlage." },
          { q: "Gilt die W-8BEN-Quellensteuer für weltweite Verkäufe?", a: "Nein, sie gilt ausschließlich für Verkäufe an Kunden in den USA." },
          { q: "Berechnet Etsy 6,5% Transaktionsgebühr auf Versandkosten?", a: "Ja, Transaktions-, Zahlungs- und Betriebsgebühren gelten auf Artikelpreis plus Versand." },
          { q: "Werden meine Zahlen gespeichert?", a: "Nein. Alle Berechnungen laufen zu 100% lokal in Ihrem Browser." },
        ],
        footerTagline: "Transparente Netto-Auszahlungsrechner für Creator & Verkäufer",
        footAbout: "Über uns", footContact: "Kontakt", footReport: "Gebühr melden", footPrivacy: "Datenschutz", footTerms: "Nutzungsbedingungen",
        footerDisclaimer: "Unabhängiges Berechnungstool. Nicht verbunden mit Valve, Etsy, Roblox, Gumroad, Whop oder Patreon. Keine Steuer- oder Rechtsberatung. © 2026–2027 NetTake (nettakecalc.com).",
      },
      es: {
        heroTitle: "Descubre cuánto conservas realmente tras comisiones e impuestos.",
        heroSubtitle: "Calculadoras de pago neto real para Steam, Etsy, Roblox DevEx, Gumroad, Whop y Patreon (2027) con precios regionales, IVA, retención W-8BEN y pérdida cambiaria.",
        verifiedLabel: "Tarifas verificadas " + LAST_VERIFIED,
        shareBtn: "Compartir enlace",
        shareCopied: "¡Enlace con tu cálculo copiado!",
        reportRate: "Reportar tarifa",
        simpleMode: "Simple",
        advancedMode: "Avanzado",
        expandAdv: "Ver opciones avanzadas (Regiones, Impuestos y FX)",
        collapseAdv: "Ocultar opciones avanzadas",
        resultTitle: "Desglose de pago neto real",
        resetBtn: "Restablecer",
        kpiNet: "Pago neto",
        kpiKeep: "Retención real",
        kpiDeduct: "Deducciones",
        ofGross: "del bruto de lista",
        perUnit: "/ unidad",
        legNet: "Beneficio neto",
        legCost: "Tus costes",
        legFee: "Comisiones",
        legTax: "Impuestos / Reembolsos / FX",
        mobDetails: "Detalles ↑",
        steamImportHeading: "Pega una URL de Steam o AppID (Estimador instantáneo)",
        steamImportBadge: "Datos públicos Steam + Boxleiter",
        steamFetchBtn: "Importar",
        steamFetching: "Cargando...",
        demoLabel: "Probar:",
        steamErrInvalid: "Introduce una URL válida de Steam o un AppID numérico.",
        steamErrOffline: "La consulta en vivo funciona en nettakecalc.com. Prueba los ejemplos de arriba.",
        steamErrNotFound: "No se pudo cargar ese AppID ahora. Verifica el ID o ingresa los datos manualmente.",
        steamF2pWarn: "Juego Free-to-Play detectado. El modelo Boxleiter aplica solo a títulos de pago.",
        steamSoonWarn: "Juego próximo a lanzarse. Introduce tu precio planeado y ventas objetivo abajo.",
        steamReviewsLbl: "Reseñas compradas en Steam",
        steamMultLbl: "Multiplicador Boxleiter (x)",
        steamMultTip: "Copias estimadas por cada reseña directa en Steam (típico: 25x–40x).",
        steamPromoLbl: "Descuento promedio en ofertas (%)",
        steamPromoTip: "Descuento medio acumulado entre lanzamiento y rebajas de temporada.",
        steamApplyEst: "Usando estimación Boxleiter",
        usPrice: "Precio lista EE.UU. ($)",
        unitsSold: "Unidades vendidas",
        taxResidency: "Residencia fiscal (W-8BEN)",
        taxResTip: "La retención de regalías de EE.UU. solo se aplica a la parte de compradores estadounidenses.",
        regionMix: "Mix de 4 regiones (se normaliza automáticamente al 100%)",
        regUs: "EE.UU.", regEu: "UE / UK", regCn: "CN / APAC", regRow: "LATAM / Resto",
        regDiscount: "Descuento regional medio (%)",
        vatRate: "IVA / GST medio (%)",
        refundRate: "Tasa de reembolsos (%)",
        chargebackRate: "Contracargos (%)",
        fxSpread: "Pérdida bancaria / FX (%)",
        steamDirectOk: "Cuota Steam Direct ($100) recuperable (Bruto ajustado ≥ $1.000).",
        steamDirectWait: "Nota: La cuota de $100 se reembolsa al alcanzar $1.000 de bruto ajustado.",
        w8SaveTip: "Aviso W-8BEN: Aplicar un tratado fiscal del 0% con tu TIN ahorraría",
        etsyPrice: "Precio del artículo ($)",
        etsyShipBuyer: "Envío pagado por comprador ($)",
        etsyCost: "Coste del producto ($)",
        etsyShipLabel: "Coste real de envío ($)",
        etsyCountry: "País de la tienda (Banco)",
        etsyQty: "Número de pedidos",
        etsyOffsite: "Anuncios externos (Offsite Ads)",
        etsyOffNone: "Ninguno (0%)",
        etsyOff15: "Estándar (<$10k/año: 15%, tope $100)",
        etsyOff12: "Obligatorio (≥$10k/año: 12%, tope $100)",
        etsyConv: "Conversión de divisa (+2,5%)",
        etsyVatOnFees: "Incluir IVA sobre comisiones de Etsy",
        etsyBuyerTax: "Impuesto comprador % (base pago)",
        etsyAdBudget: "Gasto en Etsy Ads ($ total)",
        etsyTargetProfit: "Precio inverso: Beneficio objetivo / pedido ($)",
        etsyTargetHint: "Precio necesario para lograr el objetivo:",
        etsyOrderNote: "Supuesto: 1 artículo por pedido ($0,20 anuncio + 1 comisión fija por pedido).",
        rbxAmount: "Robux ganados a retirar",
        rbxTier: "Tarifa DevEx",
        rbxStd: "DevEx Estándar ($0,0038 / Robux)",
        rbxLeg: "Tarifa anterior ($0,0035 / Robux)",
        rbx18: "Referencia nivel superior ($0,0054 / Robux)",
        rbxTeamSplit: "Tu porcentaje del equipo (%)",
        rbxMinWarn: "El mínimo para retirar en DevEx es 30.000 Robux.",
        rbxCompareTitle: "Comparativa de tarifas DevEx",
        gumPrice: "Precio del producto ($)",
        gumSales: "Ventas mensuales",
        gumChannel: "Canal de venta",
        gumDirect: "Venta directa (10% + $0,50)",
        gumDirectHigh: "Directa >$20k referencia (5% + $0,50)",
        gumDiscover: "Gumroad Discover (30%)",
        gumOwn: "Checkout propio Stripe (2,9% + $0,30)",
        gumCard: "Incluir comisión tarjeta/PayPal (2,9% + $0,30)",
        whopPrice: "Precio de oferta ($)",
        whopSales: "Número de ventas",
        whopPlan: "Tarifa de plataforma Whop",
        whopZero: "Checkout directo (0% base)",
        whopMarket: "Marketplace Whop (3%)",
        whopIntl: "Recargo tarjeta internacional (+1,5%)",
        whopTaxAddon: "Complemento impuestos (+0,5%)",
        whopAff: "Comisión de afiliados (%)",
        patPrice: "Precio mensual ($)",
        patMembers: "Miembros de pago",
        patPlan: "Plan de creador",
        patStd: "Estándar (10%)",
        patLegPro: "Legacy Pro (8%)",
        patMerch: "Pro + Merch (11%)",
        patFounders: "Legacy Founders (5%)",
        patIos: "Compra in-app Apple iOS (+30% Apple)",
        wfGross: "Ingresos brutos de lista",
        wfRegDisc: "Descuento regional",
        wfPromoDisc: "Descuento medio en ofertas",
        wfActualPaid: "Pagado por clientes",
        wfVat: "IVA / Impuesto ventas (previo)",
        wfRefund: "Reembolsos",
        wfChargeback: "Contracargos",
        wfAdjGross: "Bruto ajustado",
        wfValveCut: "Comisión escalonada Steam",
        wfW8: "Retención EE.UU. W-8BEN (solo EE.UU.)",
        wfFx: "Pérdida bancaria / FX",
        wfNet: "Pago neto estimado",
        wfOrderRev: "Ingresos totales del pedido",
        wfCogs: "Coste de producto y envío",
        wfListing: "Tarifa de publicación ($0,20)",
        wfTrans: "Comisión de transacción (6,5%)",
        wfProc: "Procesamiento de pago",
        wfRegFee: "Tarifa operativa regulatoria",
        wfOffsite: "Offsite Ads (tope $100/pedido)",
        wfConv: "Conversión de divisa (2,5%)",
        wfVatFees: "IVA sobre comisiones",
        wfAds: "Gasto Etsy Ads",
        wfPlatFee: "Comisión de plataforma",
        wfIosFee: "Comisión Apple iOS (30%)",
        wfAffFee: "Pago a afiliados",
        wfTeamCut: "Reparto de equipo",
        refTitle: "Tabla de tarifas de plataformas 2027",
        refSubtitle: "Sincronizada automáticamente desde la configuración verificada de NetTake (" + LAST_VERIFIED + ").",
        thPlat: "Plataforma", thBase: "Comisión base", thPay: "Procesamiento", thExtra: "Deducciones ocultas clave",
        guideTitle: "Por qué tu ingreso real es menor que la comisión anunciada",
        guideIntro: "Más allá del porcentaje titular, tres capas silenciosas reducen un 15%–30% adicional:",
        guides: [
          { t: "1. IVA incluido en el precio", d: "En UE, Reino Unido y Japón el IVA (10%–22%) se deduce antes de repartir ingresos con la plataforma." },
          { t: "2. Retención W-8BEN en EE.UU.", d: "Sin tratado ni TIN, el IRS retiene el 30% de las ventas en EE.UU. Con tratado aplicable baja al 0%–10%." },
          { t: "3. Tarifas regulatorias y cambio", d: "Etsy aplica cargos regulatorios (hasta 1,97%) más 2,5% de conversión y los bancos suman otro 1%–3%." },
        ],
        faqTitle: "Preguntas frecuentes",
        faqs: [
          { q: "¿Qué precisión tiene el estimador por URL de Steam?", a: "Valve no publica ventas reales. NetTake usa precios públicos, reseñas directas de Steam y el multiplicador Boxleiter ajustable (25x–40x) como referencia realista." },
          { q: "¿La retención W-8BEN aplica a todas mis ventas globales?", a: "No, solo aplica a la proporción de ventas realizadas a compradores de EE.UU." },
          { q: "¿Etsy cobra el 6,5% también sobre el envío?", a: "Sí, tanto la comisión de transacción como procesamiento y tarifa regulatoria incluyen el envío cobrado al comprador." },
          { q: "¿Se guardan mis cifras en algún servidor?", a: "No. Todos los cálculos se ejecutan localmente en tu navegador." },
        ],
        footerTagline: "Calculadoras transparentes de ingresos netos para creadores",
        footAbout: "Acerca de", footContact: "Contacto", footReport: "Reportar tarifa", footPrivacy: "Privacidad", footTerms: "Términos",
        footerDisclaimer: "Herramienta independiente de estimación. No afiliada a Valve, Etsy, Roblox, Gumroad, Whop ni Patreon. No constituye asesoría fiscal o legal. © 2026–2027 NetTake (nettakecalc.com).",
      },
      fr: {
        heroTitle: "Découvrez ce que vous gardez vraiment après commissions et taxes.",
        heroSubtitle: "Calculateurs de revenu net réel pour Steam, Etsy, Roblox DevEx, Gumroad, Whop & Patreon (2027) incluant prix régionaux, TVA, retenue W-8BEN, frais réglementaires et change.",
        verifiedLabel: "Tarifs vérifiés le " + LAST_VERIFIED,
        shareBtn: "Partager",
        shareCopied: "Lien de partage avec vos paramètres copié !",
        reportRate: "Signaler un tarif",
        simpleMode: "Simple",
        advancedMode: "Avancé",
        expandAdv: "Afficher options avancées (Régions, Taxes & FX)",
        collapseAdv: "Masquer les options avancées",
        resultTitle: "Détail du paiement net réel",
        resetBtn: "Réinitialiser",
        kpiNet: "Paiement net",
        kpiKeep: "Taux net conservé",
        kpiDeduct: "Total déduit",
        ofGross: "du brut affiché",
        perUnit: "/ unité",
        legNet: "Bénéfice net",
        legCost: "Vos coûts",
        legFee: "Frais plateforme",
        legTax: "Taxes / Remb. / FX",
        mobDetails: "Détails ↑",
        steamImportHeading: "Coller une URL Steam ou un AppID (Estimation instantanée)",
        steamImportBadge: "Données publiques Steam + Boxleiter",
        steamFetchBtn: "Importer",
        steamFetching: "Chargement...",
        demoLabel: "Essayer :",
        steamErrInvalid: "Veuillez saisir une URL Steam valide ou un AppID numérique.",
        steamErrOffline: "L'import en direct fonctionne sur nettakecalc.com. Utilisez les exemples ci-dessus.",
        steamErrNotFound: "Impossible de charger cet AppID. Vérifiez le numéro ou saisissez manuellement.",
        steamF2pWarn: "Jeu Free-to-Play détecté. Le modèle Boxleiter s'applique uniquement aux jeux payants.",
        steamSoonWarn: "Jeu à paraître détecté. Saisissez votre prix prévu et votre objectif de ventes ci-dessous.",
        steamReviewsLbl: "Avis d'achats Steam directs",
        steamMultLbl: "Multiplicateur Boxleiter (x)",
        steamMultTip: "Copies estimées par avis direct Steam (généralement 25x à 40x).",
        steamPromoLbl: "Remise promo moyenne (%)",
        steamPromoTip: "Remise moyenne sur le cycle de vie (lancement + soldes).",
        steamApplyEst: "Estimation Boxleiter active",
        usPrice: "Prix catalogue US ($)",
        unitsSold: "Unités vendues",
        taxResidency: "Résidence fiscale (W-8BEN)",
        taxResTip: "La retenue US s'applique uniquement à la part des acheteurs américains (France avec TIN = 0%).",
        regionMix: "Mix 4 régions (normalisé automatiquement à 100%)",
        regUs: "États-Unis", regEu: "UE / UK", regCn: "CN / APAC", regRow: "LATAM / Reste",
        regDiscount: "Remise régionale moyenne (%)",
        vatRate: "TVA / GST moyenne (%)",
        refundRate: "Taux de remboursement (%)",
        chargebackRate: "Taux d'impayés (%)",
        fxSpread: "Frais de change / virement (%)",
        steamDirectOk: "Frais Steam Direct (100 $) récupérables (Brut ajusté ≥ 1 000 $).",
        steamDirectWait: "Note : Les 100 $ Steam Direct sont remboursés dès 1 000 $ de brut ajusté.",
        w8SaveTip: "Alerte W-8BEN : Une convention fiscale à 0% avec votre NIF économiserait",
        etsyPrice: "Prix de l'article ($)",
        etsyShipBuyer: "Livraison payée par l'acheteur ($)",
        etsyCost: "Coût de revient ($)",
        etsyShipLabel: "Coût réel d'expédition ($)",
        etsyCountry: "Pays de la boutique (Banque)",
        etsyQty: "Nombre de commandes",
        etsyOffsite: "Publicités hors site (Offsite Ads)",
        etsyOffNone: "Aucune (0%)",
        etsyOff15: "Standard (<10k $/an : 15%, plafond 100 $)",
        etsyOff12: "Obligatoire (≥10k $/an : 12%, plafond 100 $)",
        etsyConv: "Conversion de devise (+2,5%)",
        etsyVatOnFees: "Inclure la TVA sur les frais Etsy",
        etsyBuyerTax: "Taxe acheteur % (base paiement)",
        etsyAdBudget: "Dépenses Etsy Ads ($ total)",
        etsyTargetProfit: "Prix inverse : Bénéfice cible / commande ($)",
        etsyTargetHint: "Prix requis pour atteindre l'objectif :",
        etsyOrderNote: "Hypothèse : 1 article par commande (0,20 $ mise en ligne + 1 frais fixe de paiement).",
        rbxAmount: "Robux gagnés à convertir",
        rbxTier: "Barème DevEx",
        rbxStd: "DevEx Standard (0,0038 $ / Robux)",
        rbxLeg: "Ancien taux (0,0035 $ / Robux)",
        rbx18: "Référence palier supérieur (0,0054 $ / Robux)",
        rbxTeamSplit: "Votre part d'équipe (%)",
        rbxMinWarn: "Le seuil minimum DevEx est de 30 000 Robux gagnés.",
        rbxCompareTitle: "Comparaison des taux DevEx",
        gumPrice: "Prix du produit ($)",
        gumSales: "Ventes mensuelles",
        gumChannel: "Canal de vente",
        gumDirect: "Vente directe (10% + 0,50 $)",
        gumDirectHigh: "Direct >20k $ référence (5% + 0,50 $)",
        gumDiscover: "Gumroad Discover (30%)",
        gumOwn: "Paiement Stripe propre (2,9% + 0,30 $)",
        gumCard: "Inclure frais carte/PayPal (2,9% + 0,30 $)",
        whopPrice: "Prix de l'offre ($)",
        whopSales: "Nombre de ventes",
        whopPlan: "Tarif plateforme Whop",
        whopZero: "Paiement direct (0% base)",
        whopMarket: "Marketplace Whop (3%)",
        whopIntl: "Supplément carte internationale (+1,5%)",
        whopTaxAddon: "Option gestion fiscale (+0,5%)",
        whopAff: "Commission affiliés (%)",
        patPrice: "Prix mensuel ($)",
        patMembers: "Membres payants",
        patPlan: "Offre créateur",
        patStd: "Standard (10%)",
        patLegPro: "Legacy Pro (8%)",
        patMerch: "Pro + Merch (11%)",
        patFounders: "Legacy Founders (5%)",
        patIos: "Achat intégré Apple iOS (+30% Apple)",
        wfGross: "Revenu brut catalogue",
        wfRegDisc: "Remise régionale",
        wfPromoDisc: "Remise promo moyenne",
        wfActualPaid: "Payé par les clients",
        wfVat: "TVA / Taxes (avant partage)",
        wfRefund: "Remboursements",
        wfChargeback: "Impayés / litiges",
        wfAdjGross: "Brut ajusté",
        wfValveCut: "Commission progressive Steam",
        wfW8: "Retenue US W-8BEN (part US seule)",
        wfFx: "Frais de change / virement",
        wfNet: "Paiement net estimé",
        wfOrderRev: "Revenu total commande",
        wfCogs: "Vos coûts produit & envoi",
        wfListing: "Frais de mise en ligne (0,20 $)",
        wfTrans: "Frais de transaction (6,5%)",
        wfProc: "Traitement des paiements",
        wfRegFee: "Frais réglementaires d'exploitation",
        wfOffsite: "Offsite Ads (plafond 100 $/cmd)",
        wfConv: "Conversion devise (2,5%)",
        wfVatFees: "TVA sur frais vendeur",
        wfAds: "Budget Etsy Ads",
        wfPlatFee: "Commission plateforme",
        wfIosFee: "Commission Apple iOS (30%)",
        wfAffFee: "Commission affiliés",
        wfTeamCut: "Part de l'équipe",
        refTitle: "Tableau des frais des plateformes 2027",
        refSubtitle: "Synchronisé automatiquement depuis la table vérifiée de NetTake (" + LAST_VERIFIED + ").",
        thPlat: "Plateforme", thBase: "Commission de base", thPay: "Paiement", thExtra: "Principales déductions cachées",
        guideTitle: "Pourquoi votre revenu réel est inférieur au taux affiché",
        guideIntro: "En plus de la commission officielle, trois couches réduisent votre net de 15% à 30% supplémentaires :",
        guides: [
          { t: "1. TVA incluse dans le prix", d: "En UE, au Royaume-Uni et au Japon, 10% à 22% de TVA sont déduits avant le partage des revenus." },
          { t: "2. Retenue US W-8BEN", d: "Sans numéro fiscal (NIF) ou convention, l'IRS retient 30% sur les ventes US (0% pour la France avec TIN)." },
          { t: "3. Frais réglementaires & change", d: "Etsy ajoute jusqu'à 1,97% de frais réglementaires (1,14% en France) et 2,5% de change, plus les frais bancaires." },
        ],
        faqTitle: "Questions fréquentes",
        faqs: [
          { q: "L'estimateur d'URL Steam est-il fiable ?", a: "Valve ne publie pas les ventes exactes. NetTake combine les prix publics, les avis directs Steam et le multiplicateur Boxleiter ajustable (25x–40x) pour une estimation réaliste." },
          { q: "La retenue W-8BEN s'applique-t-elle aux ventes mondiales ?", a: "Non, uniquement sur la part de revenus provenant des acheteurs situés aux États-Unis." },
          { q: "Etsy prélève-t-il 6,5% sur les frais de port ?", a: "Oui, la commission de transaction, le traitement de paiement et les frais réglementaires portent sur l'article + la livraison facturée." },
          { q: "Mes chiffres sont-ils envoyés à un serveur ?", a: "Non. Tous les calculs s'exécutent localement dans votre navigateur." },
        ],
        footerTagline: "Calculateurs transparents de revenu net pour créateurs et vendeurs",
        footAbout: "À propos", footContact: "Contact", footReport: "Signaler un tarif", footPrivacy: "Confidentialité", footTerms: "Conditions",
        footerDisclaimer: "Outil d'estimation indépendant. Non affilié à Valve, Etsy, Roblox, Gumroad, Whop ou Patreon. Ne constitue pas un conseil fiscal ou juridique. © 2026–2027 NetTake (nettakecalc.com).",
      },
    };

    const PLATFORMS = [
      { id: "steam", label: "Steam", tag: "URL", featured: true },
      { id: "amazon", label: "Amazon FBA", tag: "15%", featured: true },
      { id: "tiktok", label: "TikTok Shop", tag: "6%", featured: true },
      { id: "etsy", label: "Etsy", tag: "2027", featured: true },
      { id: "roblox", label: "Roblox DevEx", tag: "", featured: true },
      { id: "upwork", label: "Upwork", tag: "0-15%", featured: true },
      { id: "ebay", label: "eBay", tag: "13.6%", featured: false },
      { id: "shopify", label: "Shopify", tag: "", featured: false },
      { id: "twitch", label: "Twitch", tag: "50/70%", featured: false },
      { id: "appstore", label: "App Store / Play", tag: "15%", featured: false },
      { id: "stripePaypal", label: "Stripe / PayPal", tag: "", featured: false },
      { id: "fiverr", label: "Fiverr", tag: "20%", featured: false },
      { id: "youtube", label: "YouTube", tag: "RPM", featured: false },
      { id: "gumroad", label: "Gumroad", tag: "", featured: false },
      { id: "whop", label: "Whop", tag: "0%", featured: false },
      { id: "patreon", label: "Patreon", tag: "", featured: false },
    ];

    // =========================================================================
    // 3. STATE & DEFAULTS (WITH STRICT URL PARAM SANITIZATION)
    // =========================================================================
    function getDefaultState() {
      const bodyDs = (document.body && document.body.dataset) || {};
      const initPlat = (bodyDs.defaultPlatform && PLATFORMS.some(p => p.id === bodyDs.defaultPlatform))
        ? bodyDs.defaultPlatform
        : "steam";
      const initCountry = (bodyDs.defaultCountry && PLATFORM_CONFIG.etsy.countries.some(c => c.code === bodyDs.defaultCountry))
        ? bodyDs.defaultCountry
        : "US";
      const initVatOnFees = ["UK", "DE", "FR", "ES", "IT", "AU"].includes(initCountry);
      return {
        platform: initPlat,
        mode: "simple",
        lang: detectInitialLang(),
        steam: {
          price: 19.99,
          units: 10000,
          treaty: "us",
          mixUs: 35,
          mixEu: 30,
          mixCn: 25,
          mixRow: 10,
          regDiscount: 22,
          promoDiscount: 0,
          vat: 12,
          refund: 12,
          chargeback: 0.5,
          fx: 1.5,
          loadedGame: null,
          multiplier: 32,
          manualUnitsOverride: false,
        },
        etsy: {
          price: 45,
          shipBuyer: 6,
          cost: 12,
          shipLabel: 5,
          country: initCountry,
          qty: 1,
          offsite: "none",
          conv: false,
          vatOnFees: initVatOnFees,
          buyerTax: 0,
          ads: 0,
          targetProfit: 25,
          calcMode: "profit",
        },
        roblox: {
          robux: 100000,
          tier: "std",
          teamSplit: 100,
          fx: 1.0,
        },
        gumroad: {
          price: 29,
          sales: 100,
          channel: "direct",
          cardFee: true,
          refund: 2,
          fx: 1.0,
        },
        whop: {
          price: 49,
          sales: 100,
          plan: "zero",
          intl: false,
          taxAddon: false,
          aff: 0,
          fx: 1.0,
        },
        patreon: {
          price: 10,
          members: 200,
          plan: "standard",
          ios: false,
          fx: 1.0,
        },
        tiktok: {
          price: 35,
          qty: 100,
          region: "us_std",
          cogs: 9,
          affiliatePct: 10,
          sellerDiscount: 0,
          buyerShip: 0,
          fulfillCost: 5.5,
          adSpend: 0,
          fx: 1.5,
        },
        upwork: {
          amount: 1000,
          feePct: 10,
          withdrawal: "ach",
          connects: 12,
          fx: 1.5,
        },
        fiverr: {
          price: 100,
          qty: 10,
          extras: 0,
          withdrawal: "paypal",
          ads: 0,
          fx: 2.0,
        },
        youtube: {
          format: "long",
          views: 100000,
          rpm: 4.0,
          usShare: 35,
          treaty: "us",
          fx: 1.5,
        },
        stripePaypal: {
          amount: 100,
          qty: 50,
          preset: "stripe_us",
          fx: 0,
        },
        amazon: {
          price: 29.99,
          qty: 500,
          cat: "std15",
          fbaTier: "large16",
          cogs: 7.50,
          storage: 0.50,
          ads: 3.00,
          fx: 1.0,
        },
        ebay: {
          price: 60,
          shipBuyer: 8,
          cat: "std",
          cogs: 22,
          shipCost: 7.50,
          promoPct: 0,
          buyerTax: 7,
          fx: 0,
        },
        shopify: {
          aov: 65,
          orders: 200,
          plan: "basic_y",
          gateway: "sp",
          cogs: 24,
          apps: 150,
          fx: 0,
        },
        twitch: {
          subs: 200,
          subPrice: 5.99,
          split: "std50",
          bits: 10000,
          ads: 120,
          preTax: 8,
          treaty: "us",
          usShare: 45,
          fx: 1.5,
        },
        appstore: {
          price: 9.99,
          units: 1000,
          tier: "small15",
          vat: 12,
          refund: 2,
          treaty: "us",
          usShare: 40,
          fx: 1.5,
        },
      };
    }

    function detectInitialLang() {
      try {
        const saved = localStorage.getItem("nt_lang");
        if (saved && I18N[saved]) return saved;
      } catch {}
      const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
      return I18N[nav] ? nav : "en";
    }

    const state = getDefaultState();

    // =========================================================================
    // 4. SECURITY & FORMATTING HELPERS
    // =========================================================================
    function escapeHtml(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function isSafeSteamImg(url) {
      if (typeof url !== "string" || !url) return false;
      try {
        const u = new URL(url);
        return u.protocol === "https:" && (
          u.hostname.endsWith(".steamstatic.com") ||
          u.hostname === "steamstatic.com"
        );
      } catch {
        return false;
      }
    }

    function clampNum(v, min, max, fallback) {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    }

    function fmtUsd(val) {
      const abs = Math.abs(val);
      const sign = val < 0 ? "-" : "";
      const decimals = abs >= 1000 ? 0 : 2;
      return sign + "$" + abs.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    }

    function fmtPct(ratio) {
      if (!Number.isFinite(ratio)) return "0.0%";
      return (ratio * 100).toFixed(1) + "%";
    }

    function t() { return I18N[state.lang] || I18N.en; }

    function showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
    }

    // =========================================================================
    // 5. STEAM 4-REGION AUTO-NORMALIZATION (ALWAYS SUMS TO 100%)
    // =========================================================================
    function setSteamRegionMix(changedKey, newVal) {
      const keys = ["mixUs", "mixEu", "mixCn", "mixRow"];
      const clamped = Math.round(clampNum(newVal, 0, 100, 0));
      state.steam[changedKey] = clamped;

      const otherKeys = keys.filter(k => k !== changedKey);
      const remaining = 100 - clamped;
      const otherSum = otherKeys.reduce((acc, k) => acc + state.steam[k], 0);

      if (remaining === 0) {
        otherKeys.forEach(k => { state.steam[k] = 0; });
      } else if (otherSum === 0) {
        const base = Math.floor(remaining / otherKeys.length);
        let rem = remaining - base * otherKeys.length;
        otherKeys.forEach(k => {
          state.steam[k] = base + (rem > 0 ? 1 : 0);
          if (rem > 0) rem--;
        });
      } else {
        let allocated = 0;
        otherKeys.forEach((k, idx) => {
          if (idx === otherKeys.length - 1) {
            state.steam[k] = Math.max(0, remaining - allocated);
          } else {
            const share = Math.round((state.steam[k] / otherSum) * remaining);
            state.steam[k] = share;
            allocated += share;
          }
        });
      }

      // Sync blended regional discount & VAT automatically from region weights
      const p = PLATFORM_CONFIG.steam.regionPresets;
      const wUs = state.steam.mixUs / 100;
      const wEu = state.steam.mixEu / 100;
      const wCn = state.steam.mixCn / 100;
      const wRow = state.steam.mixRow / 100;
      state.steam.regDiscount = Math.round((wUs * p.us.discount + wEu * p.eu.discount + wCn * p.cn.discount + wRow * p.row.discount) * 100);
      state.steam.vat = Math.round((wUs * p.us.vat + wEu * p.eu.vat + wCn * p.cn.vat + wRow * p.row.vat) * 100);
    }

    // =========================================================================
    // 6. CALCULATION ENGINES (ALL 6 PLATFORMS)
    // =========================================================================
    function calcSteam() {
      const s = state.steam;
      const L = t();
      const grossList = s.price * s.units;
      const regDiscAmt = grossList * (s.regDiscount / 100);
      const afterReg = grossList - regDiscAmt;
      const promoDiscAmt = afterReg * (s.promoDiscount / 100);
      const customerPaid = afterReg - promoDiscAmt;

      const vatAmt = s.vat > 0 ? customerPaid * (s.vat / (100 + s.vat)) : 0;
      const afterVat = customerPaid - vatAmt;
      const refundAmt = afterVat * (s.refund / 100);
      const afterRefund = afterVat - refundAmt;
      const chargebackAmt = afterRefund * (s.chargeback / 100);
      const adjGross = Math.max(0, afterRefund - chargebackAmt);

      // Progressive Valve tiered revenue share
      let valveCut = 0;
      let rem = adjGross;
      let prevCap = 0;
      for (const tier of PLATFORM_CONFIG.steam.tiers) {
        const band = Math.min(rem, tier.upTo - prevCap);
        if (band > 0) {
          valveCut += band * tier.cut;
          rem -= band;
        }
        prevCap = tier.upTo;
      }
      const effValveRate = adjGross > 0 ? valveCut / adjGross : 0.30;
      const postValve = adjGross - valveCut;

      const treatyObj = PLATFORM_CONFIG.steam.treaties.find(x => x.id === s.treaty) || PLATFORM_CONFIG.steam.treaties[0];
      const usShare = s.mixUs / 100;
      const w8Amt = postValve * usShare * treatyObj.rate;
      const preFx = postValve - w8Amt;
      const fxAmt = preFx * (s.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: L.wfGross, note: `${s.units.toLocaleString()} × $${s.price.toFixed(2)}`, amt: grossList, pct: 1, cls: "wf-sub" },
        { label: L.wfRegDisc, note: `-${s.regDiscount}%`, amt: -regDiscAmt, pct: grossList ? -regDiscAmt / grossList : 0, cls: "wf-neg" },
      ];
      if (s.promoDiscount > 0) {
        rows.push({ label: L.wfPromoDisc, note: `-${s.promoDiscount}%`, amt: -promoDiscAmt, pct: grossList ? -promoDiscAmt / grossList : 0, cls: "wf-neg" });
      }
      rows.push(
        { label: L.wfActualPaid, amt: customerPaid, pct: grossList ? customerPaid / grossList : 0, cls: "wf-sub" },
        { label: L.wfVat, note: `-${s.vat}%`, amt: -vatAmt, pct: grossList ? -vatAmt / grossList : 0, cls: "wf-neg" },
        { label: L.wfRefund, note: `-${s.refund}%`, amt: -refundAmt, pct: grossList ? -refundAmt / grossList : 0, cls: "wf-neg" },
        { label: L.wfChargeback, note: `-${s.chargeback}%`, amt: -chargebackAmt, pct: grossList ? -chargebackAmt / grossList : 0, cls: "wf-neg" },
        { label: L.wfAdjGross, amt: adjGross, pct: grossList ? adjGross / grossList : 0, cls: "wf-sub" },
        { label: `${L.wfValveCut} (${(effValveRate * 100).toFixed(1)}%)`, amt: -valveCut, pct: grossList ? -valveCut / grossList : 0, cls: "wf-fee" },
        { label: `${L.wfW8} (${(treatyObj.rate * 100).toFixed(0)}% × ${s.mixUs}%)`, amt: -w8Amt, pct: grossList ? -w8Amt / grossList : 0, cls: "wf-neg" },
        { label: `${L.wfFx} (${s.fx}%)`, amt: -fxAmt, pct: grossList ? -fxAmt / grossList : 0, cls: "wf-neg" },
        { label: L.wfNet, amt: net, pct: grossList ? net / grossList : 0, cls: "wf-final" }
      );

      const callouts = [];
      if (adjGross >= PLATFORM_CONFIG.steam.directRecoupAdjustedGross) {
        callouts.push({ type: "emerald", text: L.steamDirectOk });
      } else {
        callouts.push({ type: "amber", text: L.steamDirectWait });
      }
      if (treatyObj.rate > 0 && w8Amt > 0) {
        callouts.push({ type: "rose", text: `${L.w8SaveTip} ${fmtUsd(w8Amt)}.` });
      }

      return {
        gross: grossList,
        net,
        costs: 0,
        fees: valveCut,
        taxes: regDiscAmt + promoDiscAmt + vatAmt + refundAmt + chargebackAmt + w8Amt + fxAmt,
        perUnitText: s.units > 0 ? `${fmtUsd(net / s.units)} ${L.perUnit}` : "",
        rows,
        callouts,
      };
    }

    function calcEtsy() {
      const e = state.etsy;
      const L = t();
      const c = PLATFORM_CONFIG.etsy.countries.find(x => x.code === e.country) || PLATFORM_CONFIG.etsy.countries[0];
      const qty = Math.max(1, Math.round(e.qty));
      const offRate = e.offsite === "15" ? 0.15 : (e.offsite === "12" ? 0.12 : 0);

      // Reverse pricing solver (for 1 order, solving required item price for targetProfit)
      const pctLoad = PLATFORM_CONFIG.etsy.transactionRate + c.regPct + (1 + e.buyerTax / 100) * c.procPct + offRate + (e.conv ? PLATFORM_CONFIG.etsy.currencyConvRate : 0);
      const vatMult = e.vatOnFees ? (1 + c.vatOnFees) : 1;
      const effPct = pctLoad * vatMult;
      const fixedPerOrder = (PLATFORM_CONFIG.etsy.listingFeeUsd + c.procFlat) * vatMult;
      let reqItem = e.price;
      let reqPriceText = "";
      if (effPct < 0.95) {
        const reqTotal = (e.targetProfit + e.cost + e.shipLabel + fixedPerOrder) / (1 - effPct);
        reqItem = Math.max(0, Number((reqTotal - e.shipBuyer).toFixed(2)));
        reqPriceText = `${L.etsyTargetHint} ${fmtUsd(reqItem)}`;
      }

      const activePrice = e.calcMode === "reverse" ? reqItem : e.price;
      const orderSub = activePrice + e.shipBuyer;
      const rev = orderSub * qty;
      const cogs = (e.cost + e.shipLabel) * qty;

      const listing = PLATFORM_CONFIG.etsy.listingFeeUsd * qty;
      const trans = orderSub * PLATFORM_CONFIG.etsy.transactionRate * qty;
      const taxBaseOrder = orderSub * (1 + (e.buyerTax / 100));
      const proc = (taxBaseOrder * c.procPct + c.procFlat) * qty;
      const regFee = orderSub * c.regPct * qty;

      const offPerOrder = Math.min(PLATFORM_CONFIG.etsy.offsiteCapUsd, orderSub * offRate);
      const offsite = offPerOrder * qty;

      const conv = e.conv ? rev * PLATFORM_CONFIG.etsy.currencyConvRate : 0;
      const etsyFeesSubtotal = listing + trans + proc + regFee + offsite + conv;
      const vatOnFees = e.vatOnFees ? etsyFeesSubtotal * c.vatOnFees : 0;
      const ads = Math.max(0, e.ads);

      const totalFees = etsyFeesSubtotal + ads;
      const net = rev - cogs - totalFees - vatOnFees;

      const rows = [
        { label: L.wfOrderRev, note: `${qty} × ($${activePrice.toFixed(2)} + $${e.shipBuyer.toFixed(2)})`, amt: rev, pct: 1, cls: "wf-sub" },
        { label: L.wfCogs, amt: -cogs, pct: rev ? -cogs / rev : 0, cls: "wf-neg" },
        { label: L.wfListing, amt: -listing, pct: rev ? -listing / rev : 0, cls: "wf-fee" },
        { label: L.wfTrans, amt: -trans, pct: rev ? -trans / rev : 0, cls: "wf-fee" },
        { label: `${L.wfProc} (${(c.procPct * 100).toFixed(1)}% + $${c.procFlat.toFixed(2)})`, amt: -proc, pct: rev ? -proc / rev : 0, cls: "wf-fee" },
      ];
      if (regFee > 0) rows.push({ label: `${L.wfRegFee} (${c.code} ${(c.regPct * 100).toFixed(2)}%)`, amt: -regFee, pct: rev ? -regFee / rev : 0, cls: "wf-fee" });
      if (offsite > 0) rows.push({ label: L.wfOffsite, amt: -offsite, pct: rev ? -offsite / rev : 0, cls: "wf-fee" });
      if (conv > 0) rows.push({ label: L.wfConv, amt: -conv, pct: rev ? -conv / rev : 0, cls: "wf-neg" });
      if (vatOnFees > 0) rows.push({ label: `${L.wfVatFees} (${(c.vatOnFees * 100).toFixed(0)}%)`, amt: -vatOnFees, pct: rev ? -vatOnFees / rev : 0, cls: "wf-neg" });
      if (ads > 0) rows.push({ label: L.wfAds, amt: -ads, pct: rev ? -ads / rev : 0, cls: "wf-fee" });
      rows.push({ label: L.wfNet, amt: net, pct: rev ? net / rev : 0, cls: "wf-final" });

      const callouts = [{ type: "slate", text: L.etsyOrderNote }];
      if ((state.mode === "advanced" || e.calcMode === "reverse") && reqPriceText) {
        callouts.unshift({ type: "emerald", text: reqPriceText });
      }

      return {
        gross: rev,
        net,
        costs: cogs,
        fees: totalFees - conv,
        taxes: conv + vatOnFees,
        perUnitText: `${fmtUsd(net / qty)} ${L.perUnit}`,
        rows,
        callouts,
      };
    }

    function calcRoblox() {
      const r = state.roblox;
      const L = t();
      const cfg = PLATFORM_CONFIG.roblox;
      const rate = r.tier === "leg" ? cfg.legacyRate : (r.tier === "high" ? cfg.eligible18Rate : cfg.standardRate);
      const gross = r.robux * rate;
      const partnerCut = gross * (1 - r.teamSplit / 100);
      const preFx = gross - partnerCut;
      const fxAmt = preFx * (r.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: `${({ en: "DevEx Gross", zh: "DevEx 税前总额", ja: "DevEx 総額", de: "DevEx Brutto", es: "Bruto DevEx", fr: "Brut DevEx" })[state.lang] || "DevEx Gross"} (${r.robux.toLocaleString()} R$ × ${rate})`, amt: gross, pct: 1, cls: "wf-sub" },
      ];
      if (partnerCut > 0) rows.push({ label: `${L.wfTeamCut} (${100 - r.teamSplit}%)`, amt: -partnerCut, pct: gross ? -partnerCut / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${r.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const callouts = [
        {
          type: "emerald",
          text: `${L.rbxCompareTitle}: $0.0038 = ${fmtUsd(r.robux * cfg.standardRate)} | $0.0035 = ${fmtUsd(r.robux * cfg.legacyRate)} | $0.0054 = ${fmtUsd(r.robux * cfg.eligible18Rate)}`,
        },
      ];
      if (r.robux < cfg.minRobux) {
        callouts.unshift({ type: "amber", text: L.rbxMinWarn });
      }

      return {
        gross,
        net,
        costs: 0,
        fees: partnerCut,
        taxes: fxAmt,
        perUnitText: `$${rate}/R$`,
        rows,
        callouts,
      };
    }

    function calcGumroad() {
      const g = state.gumroad;
      const L = t();
      const cfg = PLATFORM_CONFIG.gumroad;
      const gross = g.price * g.sales;
      const refundAmt = gross * (g.refund / 100);
      const netSales = Math.max(0, gross - refundAmt);
      const effCount = g.sales * (1 - g.refund / 100);

      let platFee = 0;
      let cardFee = 0;
      if (g.channel === "direct") {
        platFee = netSales * cfg.directPct + effCount * cfg.directFlat;
        cardFee = g.cardFee ? (netSales * cfg.cardPct + effCount * cfg.cardFlat) : 0;
      } else if (g.channel === "directHigh") {
        platFee = netSales * cfg.directHighVolPct + effCount * cfg.directFlat;
        cardFee = g.cardFee ? (netSales * cfg.cardPct + effCount * cfg.cardFlat) : 0;
      } else if (g.channel === "discover") {
        platFee = netSales * cfg.discoverPct;
      } else {
        cardFee = netSales * cfg.cardPct + effCount * cfg.cardFlat;
      }

      const preFx = Math.max(0, netSales - platFee - cardFee);
      const fxAmt = preFx * (g.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: L.wfGross, note: `${g.sales} × $${g.price.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
      ];
      if (refundAmt > 0) rows.push({ label: `${L.wfRefund} (${g.refund}%)`, amt: -refundAmt, pct: gross ? -refundAmt / gross : 0, cls: "wf-neg" });
      if (platFee > 0) rows.push({ label: L.wfPlatFee, amt: -platFee, pct: gross ? -platFee / gross : 0, cls: "wf-fee" });
      if (cardFee > 0) rows.push({ label: L.wfProc, amt: -cardFee, pct: gross ? -cardFee / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${g.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      return {
        gross,
        net,
        costs: 0,
        fees: platFee + cardFee,
        taxes: refundAmt + fxAmt,
        perUnitText: g.sales > 0 ? `${fmtUsd(net / g.sales)} ${L.perUnit}` : "",
        rows,
        callouts: [],
      };
    }

    function calcWhop() {
      const w = state.whop;
      const L = t();
      const cfg = PLATFORM_CONFIG.whop;
      const gross = w.price * w.sales;
      const platPct = w.plan === "market" ? cfg.baseMarketplacePct : cfg.baseFreePct;
      const platFee = gross * platPct;
      const procPct = cfg.cardPct + (w.intl ? cfg.intlCardExtraPct : 0);
      const procFee = gross * procPct + w.sales * cfg.cardFlat;
      const taxAddonFee = w.taxAddon ? gross * cfg.taxAddonPct : 0;
      const affFee = gross * (w.aff / 100);
      const preFx = Math.max(0, gross - platFee - procFee - taxAddonFee - affFee);
      const fxAmt = preFx * (w.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: L.wfGross, note: `${w.sales} × $${w.price.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
        { label: `${L.wfPlatFee} (${(platPct * 100).toFixed(0)}%)`, amt: -platFee, pct: gross ? -platFee / gross : 0, cls: "wf-fee" },
        { label: `${L.wfProc} (${(procPct * 100).toFixed(1)}% + $0.30)`, amt: -procFee, pct: gross ? -procFee / gross : 0, cls: "wf-fee" },
      ];
      if (taxAddonFee > 0) rows.push({ label: `${L.whopTaxAddon}`, amt: -taxAddonFee, pct: gross ? -taxAddonFee / gross : 0, cls: "wf-fee" });
      if (affFee > 0) rows.push({ label: `${L.wfAffFee} (${w.aff}%)`, amt: -affFee, pct: gross ? -affFee / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${w.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      return {
        gross,
        net,
        costs: 0,
        fees: platFee + procFee + taxAddonFee + affFee,
        taxes: fxAmt,
        perUnitText: w.sales > 0 ? `${fmtUsd(net / w.sales)} ${L.perUnit}` : "",
        rows,
        callouts: [],
      };
    }

    function calcPatreon() {
      const p = state.patreon;
      const L = t();
      const cfg = PLATFORM_CONFIG.patreon;
      const gross = p.price * p.members;
      const iosFee = p.ios ? gross * cfg.iosCutPct : 0;
      const afterIos = gross - iosFee;
      const planPct = (cfg.plans[p.plan] || cfg.plans.standard).pct;
      const platFee = afterIos * planPct;
      const procFee = p.ios ? 0 : (gross * cfg.cardPct + p.members * cfg.cardFlat);
      const preFx = Math.max(0, afterIos - platFee - procFee);
      const fxAmt = preFx * (p.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: L.wfGross, note: `${p.members} × $${p.price.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
      ];
      if (iosFee > 0) rows.push({ label: L.wfIosFee, amt: -iosFee, pct: gross ? -iosFee / gross : 0, cls: "wf-neg" });
      rows.push({ label: `${L.wfPlatFee} (${(planPct * 100).toFixed(0)}%)`, amt: -platFee, pct: gross ? -platFee / gross : 0, cls: "wf-fee" });
      if (procFee > 0) rows.push({ label: `${L.wfProc} (2.9% + $0.30)`, amt: -procFee, pct: gross ? -procFee / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${p.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      return {
        gross,
        net,
        costs: 0,
        fees: platFee + procFee,
        taxes: iosFee + fxAmt,
        perUnitText: p.members > 0 ? `${fmtUsd(net / p.members)} ${L.perUnit}` : "",
        rows,
        callouts: [],
      };
    }

    const NEW_I18N = {
      en: {
        allTools: "All 11 Tools ↓",
        tkPrice: "Item Price (USD)", tkQty: "Monthly Orders", tkReg: "TikTok Shop Region & Category Rate",
        tkCogs: "Product Cost / COGS ($)", tkAff: "Creator Affiliate Commission (%)",
        tkDisc: "Seller Discount / Coupon ($)", tkBship: "Buyer-Paid Shipping ($)",
        tkFulfill: "Your Shipping / FBT Cost ($)", tkAds: "Ad Spend per Order ($)",
        tkWfGross: "Gross Order Value", tkWfDisc: "Seller Discount", tkWfRef: "TikTok Shop Referral Fee",
        tkWfAff: "Creator Affiliate Commission", tkWfCogs: "Product Cost (COGS)",
        tkWfFulfill: "Shipping & Fulfillment Cost", tkWfAds: "Ad Spend (Spark / Shop Ads)", tkWfNet: "Estimated Net Profit",
        tkRoas: (roas, maxAd) => `Break-even ROAS: ${roas}x (max ad spend per order before loss: ${maxAd}).`,
        upAmt: "Contract / Invoice Amount (USD)", upFee: "Upwork Variable Service Fee (0%–15%)",
        upWd: "Withdrawal Method", upConn: "Connects Spent ($0.15 each)",
        upWfGross: "Contract Gross Amount", upWfFee: "Upwork Variable Service Fee", upWfConn: "Connects Cost", upWfWd: "Withdrawal Fee",
        upRev: (net, quote) => `Reverse Quote: To take home ${net} net, quote ${quote} (Upwork locks your 0%–15% variable contract fee when you submit a proposal).`,
        fivPrice: "Gig Price (USD)", fivQty: "Completed Orders", fivExt: "Extras & Tips per Order ($)",
        fivWd: "Withdrawal Method", fivAds: "Promoted Gigs Ad Spend ($)",
        fivWfGross: "Gross Orders + Extras/Tips", fivWfFee: "Fiverr Seller Commission (Flat 20%)", fivWfAds: "Promoted Gigs Ad Spend",
        fivCallout: (buyer, small, net, rev) => `Buyer Total Reference: Client pays ~${buyer}/order (incl. 5.5% buyer fee${small ? " + $3 small-order fee" : ""}). To net ${net} before withdrawal, list at ${rev}.`,
        ytFmt: "Content Format & YPP Split", ytLong: "Long-Form Videos (55% Creator Share)", ytShorts: "YouTube Shorts (45% Shorts Creator Pool)",
        ytViews: "Monthly Views", ytRpm: "Creator RPM ($ per 1,000 views)", ytTreaty: "W-8BEN Tax Treaty (US Viewers Only)", ytUs: "US Audience Share (%)",
        ytWfGross: "Estimated Gross Ad Revenue (Pre-Split)", ytWfCut: "YouTube Platform Share", ytWfCreator: "Creator AdSense Share", ytWfW8: "US Viewer W-8BEN Withholding",
        ytCallout: (yr) => `Projected annual net at this monthly pace: ${yr}/yr. Under YouTube Chapter 3 W-8BEN rules, US tax withholding applies only to earnings from US viewers.`,
        spAmt: "Payment Amount (USD)", spQty: "Number of Transactions", spPreset: "Processor & Official Rate",
        spWfGross: "Gross Charge Volume", spWfProc: "Processing Fee",
        spCallout: (net, rev, qty, unit, diff) => `Reverse Charge: To net ${net} per payment, charge ${rev}. On ${qty} × ${unit}, Stripe US Card saves ${diff} vs PayPal Checkout.`,
      },
      zh: {
        allTools: "全部 11 个工具 ↓",
        tkPrice: "商品售价 (USD)", tkQty: "订单数量", tkReg: "站点与类目佣金档位",
        tkCogs: "单件采购成本 (COGS)", tkAff: "达人分销佣金 (%)",
        tkDisc: "卖家优惠券/折扣 ($)", tkBship: "买家支付运费 ($)",
        tkFulfill: "实际物流/FBT 成本 ($)", tkAds: "单笔广告成本 ($)",
        tkWfGross: "订单总金额（含买家运费）", tkWfDisc: "卖家优惠折扣", tkWfRef: "TikTok Shop 平台佣金",
        tkWfAff: "达人分销佣金", tkWfCogs: "商品采购成本 (COGS)",
        tkWfFulfill: "履约与物流成本 (FBT/自发货)", tkWfAds: "广告投放成本 (Ads)", tkWfNet: "预计净利润",
        tkRoas: (roas, maxAd) => `盈亏平衡 ROAS：${roas}x（单笔盈亏平衡广告预算：${maxAd}）。`,
        upAmt: "合同/账单金额 (USD)", upFee: "Upwork 浮动服务费率 (0%–15%)",
        upWd: "提现方式", upConn: "消耗 Connects 数量 ($0.15/个)",
        upWfGross: "合同总金额", upWfFee: "Upwork 浮动服务费", upWfConn: "Connects 投标成本", upWfWd: "提现手续费",
        upRev: (net, quote) => `反推报价：若想实际净到手 ${net}，建议向客户报价 ${quote}（Upwork 现行 0%–15% 浮动费率在签合同时锁定）。`,
        fivPrice: "服务定价 (Gig Price, USD)", fivQty: "订单数量", fivExt: "单笔加购/小费 (Extras & Tips)",
        fivWd: "提现方式", fivAds: "Promoted Gigs 广告支出 ($)",
        fivWfGross: "订单总金额（含加购与小费）", fivWfFee: "Fiverr 卖家佣金 (固定 20%)", fivWfAds: "Fiverr Promoted Gigs 广告",
        fivCallout: (buyer, small, net, rev) => `买家实付参考：单笔约 ${buyer}（含 5.5% 买家服务费${small ? " + $3 小额费" : ""}）。若单笔想净收 ${net}，建议定价 ${rev}。`,
        ytFmt: "视频类型与官方分成", ytLong: "长视频 Watch Page（创作者分成 55%）", ytShorts: "YouTube Shorts 短视频（创作者池 45%）",
        ytViews: "月度播放量 (Views)", ytRpm: "千次播放净收入 RPM ($)", ytTreaty: "W-8BEN 税收协定（仅扣美国观众部分）", ytUs: "美国观众占比 (%)",
        ytWfGross: "估算广告总收入（YouTube 分成前）", ytWfCut: "YouTube 平台抽成", ytWfCreator: "创作者 AdSense 分成", ytWfW8: "美国观众 W-8BEN 预提税",
        ytCallout: (yr) => `按此播放量预估年收入：${yr}/年。非美国创作者提交 W-8BEN 后，仅对美国观众产生的收益按协定税率预扣（中国大陆 10%，英/日/加/德 0%）。`,
        spAmt: "单笔收款金额 (USD)", spQty: "交易笔数", spPreset: "支付通道与官方费率",
        spWfGross: "收款总金额", spWfProc: "支付通道手续费",
        spCallout: (net, rev, qty, unit, diff) => `反推收费：单笔想净收 ${net}，应向客户收取 ${rev}。同金额 ${qty} × ${unit} 下，Stripe 美区卡比 PayPal Checkout 少扣 ${diff}。`,
      },
      ja: {
        allTools: "全11ツール ↓",
        tkPrice: "商品価格 (USD)", tkQty: "月間注文数", tkReg: "TikTok Shop 地域・カテゴリー料率",
        tkCogs: "商品原価 / COGS ($)", tkAff: "アフィリエイト報酬 (%)",
        tkDisc: "セラー割引 / クーポン ($)", tkBship: "購入者負担送料 ($)",
        tkFulfill: "配送・FBT コスト ($)", tkAds: "注文あたり広告費 ($)",
        tkWfGross: "注文総額", tkWfDisc: "セラー割引", tkWfRef: "TikTok Shop 手数料",
        tkWfAff: "クリエイター報酬", tkWfCogs: "商品原価 (COGS)",
        tkWfFulfill: "配送・フルフィルメント費", tkWfAds: "広告費 (Spark / Shop Ads)", tkWfNet: "推定純利益",
        tkRoas: (roas, maxAd) => `損益分岐 ROAS：${roas}x（1注文あたりの広告費上限：${maxAd}）。`,
        upAmt: "契約・請求金額 (USD)", upFee: "Upwork 変動サービス手数料 (0%–15%)",
        upWd: "出金方法", upConn: "使用 Connects 数 ($0.15/個)",
        upWfGross: "契約総額", upWfFee: "Upwork 変動手数料", upWfConn: "Connects 費用", upWfWd: "出金手数料",
        upRev: (net, quote) => `逆算見積もり：手取り ${net} を確保するには ${quote} を提示してください（契約開始時に0%–15%の手数料が固定されます）。`,
        fivPrice: "サービス価格 (USD)", fivQty: "完了注文数", fivExt: "オプション・チップ ($/件)",
        fivWd: "出金方法", fivAds: "Promoted Gigs 広告費 ($)",
        fivWfGross: "注文総額（オプション・チップ含む）", fivWfFee: "Fiverr 出品者手数料 (一律 20%)", fivWfAds: "Promoted Gigs 広告費",
        fivCallout: (buyer, small, net, rev) => `購入者支払額の目安：約 ${buyer}/件（5.5%手数料${small ? " + $3少額手数料" : ""}含む）。出金前に ${net} を残すには ${rev} で出品してください。`,
        ytFmt: "動画形式とYPP分配率", ytLong: "通常動画 Watch Page（クリエイター 55%）", ytShorts: "YouTube ショート（クリエイタープール 45%）",
        ytViews: "月間再生回数", ytRpm: "クリエイター RPM（1,000再生あたり $）", ytTreaty: "W-8BEN 租税条約（米国視聴者分のみ）", ytUs: "米国視聴者比率 (%)",
        ytWfGross: "推定総広告収益（分配前）", ytWfCut: "YouTube 取り分", ytWfCreator: "クリエイター AdSense 取り分", ytWfW8: "米国視聴者分 W-8BEN 源泉徴収",
        ytCallout: (yr) => `このペースでの年間推定手取り：${yr}/年。W-8BEN 提出時は米国視聴者からの収益のみ源泉徴収対象となります。`,
        spAmt: "1件あたり決済額 (USD)", spQty: "取引件数", spPreset: "決済手段と公式料率",
        spWfGross: "総決済額", spWfProc: "決済手数料",
        spCallout: (net, rev, qty, unit, diff) => `逆算請求額：1件あたり ${net} の手取りには ${rev} を請求。${qty} × ${unit} では Stripe が PayPal Checkout より ${diff} お得です。`,
      },
      de: {
        allTools: "Alle 11 Tools ↓",
        tkPrice: "Artikelpreis (USD)", tkQty: "Monatliche Bestellungen", tkReg: "TikTok Shop Region & Gebührensatz",
        tkCogs: "Wareneinsatz / COGS ($)", tkAff: "Creator-Affiliate-Provision (%)",
        tkDisc: "Händlerrabatt / Gutschein ($)", tkBship: "Käufer-Versandkosten ($)",
        tkFulfill: "Versand- / FBT-Kosten ($)", tkAds: "Werbekosten pro Bestellung ($)",
        tkWfGross: "Brutto-Bestellwert", tkWfDisc: "Händlerrabatt", tkWfRef: "TikTok Shop Vermittlungsgebühr",
        tkWfAff: "Creator-Affiliate-Provision", tkWfCogs: "Wareneinsatz (COGS)",
        tkWfFulfill: "Versand & Fulfillment", tkWfAds: "Werbeausgaben (Ads)", tkWfNet: "Geschätzter Nettogewinn",
        tkRoas: (roas, maxAd) => `Break-even-ROAS: ${roas}x (max. Werbebudget pro Bestellung: ${maxAd}).`,
        upAmt: "Auftrags- / Rechnungsbetrag (USD)", upFee: "Variable Upwork-Gebühr (0%–15%)",
        upWd: "Auszahlungsmethode", upConn: "Verbrauchte Connects ($0,15/St.)",
        upWfGross: "Brutto-Auftragswert", upWfFee: "Upwork Servicegebühr", upWfConn: "Connects-Kosten", upWfWd: "Auszahlungsgebühr",
        upRev: (net, quote) => `Rückwärts-Kalkulation: Für ${net} netto sollten Sie ${quote} anbieten (Upwork fixiert die 0%–15% Gebühr pro Vertrag).`,
        fivPrice: "Gig-Preis (USD)", fivQty: "Abgeschlossene Aufträge", fivExt: "Extras & Trinkgeld pro Auftrag ($)",
        fivWd: "Auszahlungsmethode", fivAds: "Promoted Gigs Werbekosten ($)",
        fivWfGross: "Brutto-Aufträge + Extras/Trinkgeld", fivWfFee: "Fiverr Verkäuferprovision (20% pauschal)", fivWfAds: "Promoted Gigs Werbung",
        fivCallout: (buyer, small, net, rev) => `Käuferpreis-Hinweis: Kunde zahlt ca. ${buyer}/Auftrag (inkl. 5,5% Käufergebühr${small ? " + 3 $ Kleinbetrag" : ""}). Für ${net} netto listen Sie für ${rev}.`,
        ytFmt: "Videoformat & YPP-Anteil", ytLong: "Langformat-Videos (55% Creator-Anteil)", ytShorts: "YouTube Shorts (45% Shorts-Pool)",
        ytViews: "Monatliche Aufrufe", ytRpm: "Creator-RPM ($ pro 1.000 Aufrufe)", ytTreaty: "W-8BEN Steuerabkommen (nur US-Zuschauer)", ytUs: "US-Zuschaueranteil (%)",
        ytWfGross: "Geschätzte Brutto-Werbeeinnahmen", ytWfCut: "YouTube Plattformanteil", ytWfCreator: "Creator AdSense-Anteil", ytWfW8: "US-Quellensteuer (W-8BEN)",
        ytCallout: (yr) => `Hochgerechnetes Jahresnetto: ${yr}/Jahr. Mit W-8BEN gilt die US-Quellensteuer nur für Einnahmen von US-Zuschauern.`,
        spAmt: "Zahlungsbetrag (USD)", spQty: "Anzahl Transaktionen", spPreset: "Zahlungsanbieter & Tarif",
        spWfGross: "Brutto-Zahlungsvolumen", spWfProc: "Transaktionsgebühr",
        spCallout: (net, rev, qty, unit, diff) => `Rückrechnung: Für ${net} netto pro Zahlung berechnen Sie ${rev}. Bei ${qty} × ${unit} spart Stripe US ${diff} gegenüber PayPal Checkout.`,
      },
      es: {
        allTools: "Ver 11 herramientas ↓",
        tkPrice: "Precio del producto (USD)", tkQty: "Pedidos mensuales", tkReg: "Región y comisión de TikTok Shop",
        tkCogs: "Costo del producto / COGS ($)", tkAff: "Comisión de afiliados (%)",
        tkDisc: "Descuento del vendedor ($)", tkBship: "Envío pagado por comprador ($)",
        tkFulfill: "Tu costo de envío / FBT ($)", tkAds: "Gasto en anuncios por pedido ($)",
        tkWfGross: "Valor bruto del pedido", tkWfDisc: "Descuento del vendedor", tkWfRef: "Comisión de TikTok Shop",
        tkWfAff: "Comisión de creadores afiliados", tkWfCogs: "Costo del producto (COGS)",
        tkWfFulfill: "Costo de envío y logística", tkWfAds: "Gasto en anuncios (Ads)", tkWfNet: "Beneficio neto estimado",
        tkRoas: (roas, maxAd) => `ROAS de equilibrio: ${roas}x (gasto publicitario máx. por pedido: ${maxAd}).`,
        upAmt: "Monto del contrato (USD)", upFee: "Comisión variable Upwork (0%–15%)",
        upWd: "Método de retiro", upConn: "Connects gastados ($0.15 c/u)",
        upWfGross: "Monto bruto del contrato", upWfFee: "Comisión variable Upwork", upWfConn: "Costo de Connects", upWfWd: "Tarifa de retiro",
        upRev: (net, quote) => `Cotización inversa: Para recibir ${net} netos, cotiza ${quote} (Upwork fija la tarifa 0%–15% al enviar la propuesta).`,
        fivPrice: "Precio del Gig (USD)", fivQty: "Pedidos completados", fivExt: "Extras y propinas por pedido ($)",
        fivWd: "Método de retiro", fivAds: "Gasto en Promoted Gigs ($)",
        fivWfGross: "Pedidos brutos + Extras/Propinas", fivWfFee: "Comisión Fiverr vendedor (20% fija)", fivWfAds: "Anuncios Promoted Gigs",
        fivCallout: (buyer, small, net, rev) => `Referencia comprador: El cliente paga ~${buyer}/pedido (incl. 5.5% tarifa${small ? " + $3 pedido pequeño" : ""}). Para ganar ${net} netos, publica a ${rev}.`,
        ytFmt: "Formato y reparto YPP", ytLong: "Videos largos (55% creador)", ytShorts: "YouTube Shorts (45% fondo Shorts)",
        ytViews: "Vistas mensuales", ytRpm: "RPM del creador ($ por 1,000 vistas)", ytTreaty: "Tratado fiscal W-8BEN (solo audiencia EE.UU.)", ytUs: "Porcentaje audiencia EE.UU. (%)",
        ytWfGross: "Ingresos publicitarios brutos", ytWfCut: "Parte de YouTube", ytWfCreator: "Parte AdSense del creador", ytWfW8: "Retención W-8BEN (audiencia EE.UU.)",
        ytCallout: (yr) => `Ingreso neto anual estimado: ${yr}/año. Con W-8BEN, la retención de EE.UU. aplica solo a vistas de Estados Unidos.`,
        spAmt: "Monto del pago (USD)", spQty: "Número de transacciones", spPreset: "Procesador y tarifa oficial",
        spWfGross: "Volumen bruto cobrado", spWfProc: "Comisión de procesamiento",
        spCallout: (net, rev, qty, unit, diff) => `Cobro inverso: Para recibir ${net} netos por pago, cobra ${rev}. En ${qty} × ${unit}, Stripe US ahorra ${diff} frente a PayPal Checkout.`,
      },
      fr: {
        allTools: "Les 11 outils ↓",
        tkPrice: "Prix du produit (USD)", tkQty: "Commandes mensuelles", tkReg: "Région et commission TikTok Shop",
        tkCogs: "Coût produit / COGS ($)", tkAff: "Commission créateur affilié (%)",
        tkDisc: "Remise vendeur / Coupon ($)", tkBship: "Frais de port acheteur ($)",
        tkFulfill: "Votre coût d'expédition / FBT ($)", tkAds: "Budget pub par commande ($)",
        tkWfGross: "Valeur brute de commande", tkWfDisc: "Remise vendeur", tkWfRef: "Commission TikTok Shop",
        tkWfAff: "Commission créateur affilié", tkWfCogs: "Coût produit (COGS)",
        tkWfFulfill: "Expédition & logistique", tkWfAds: "Dépenses publicitaires", tkWfNet: "Bénéfice net estimé",
        tkRoas: (roas, maxAd) => `ROAS seuil de rentabilité : ${roas}x (budget pub max par commande : ${maxAd}).`,
        upAmt: "Montant du contrat (USD)", upFee: "Frais variables Upwork (0%–15%)",
        upWd: "Méthode de retrait", upConn: "Connects utilisés (0,15 $/unité)",
        upWfGross: "Montant brut du contrat", upWfFee: "Frais variables Upwork", upWfConn: "Coût des Connects", upWfWd: "Frais de retrait",
        upRev: (net, quote) => `Devis inversé : Pour toucher ${net} nets, facturez ${quote} (Upwork verrouille le taux 0%–15% par contrat).`,
        fivPrice: "Prix du Gig (USD)", fivQty: "Commandes terminées", fivExt: "Extras et pourboires par commande ($)",
        fivWd: "Méthode de retrait", fivAds: "Budget Promoted Gigs ($)",
        fivWfGross: "Commandes brutes + Extras/Pourboires", fivWfFee: "Commission vendeur Fiverr (20% fixe)", fivWfAds: "Publicité Promoted Gigs",
        fivCallout: (buyer, small, net, rev) => `Total acheteur estimé : ~${buyer}/commande (incl. 5,5% frais${small ? " + 3 $ petite commande" : ""}). Pour ${net} nets, affichez ${rev}.`,
        ytFmt: "Format vidéo et partage YPP", ytLong: "Vidéos longues (55% créateur)", ytShorts: "YouTube Shorts (45% pool Shorts)",
        ytViews: "Vues mensuelles", ytRpm: "RPM créateur ($ pour 1 000 vues)", ytTreaty: "Convention fiscale W-8BEN (vues US)", ytUs: "Part d'audience US (%)",
        ytWfGross: "Revenus pub bruts estimés", ytWfCut: "Part YouTube", ytWfCreator: "Part AdSense créateur", ytWfW8: "Retenue W-8BEN (vues US)",
        ytCallout: (yr) => `Revenu net annuel estimé : ${yr}/an. Avec le formulaire W-8BEN, la retenue US s'applique uniquement aux vues américaines.`,
        spAmt: "Montant du paiement (USD)", spQty: "Nombre de transactions", spPreset: "Processeur et tarif officiel",
        spWfGross: "Volume brut encaissé", spWfProc: "Frais de traitement",
        spCallout: (net, rev, qty, unit, diff) => `Calcul inversé : Pour toucher ${net} nets, facturez ${rev}. Sur ${qty} × ${unit}, Stripe US économise ${diff} vs PayPal Checkout.`,
      },
    };
    function nt() { return NEW_I18N[state.lang] || NEW_I18N.en; }
    function pt() { return (window.NT_PRO_I18N && (window.NT_PRO_I18N[state.lang] || window.NT_PRO_I18N.en)) || {}; }
    function pickLbl(lbl) { return typeof lbl === "string" ? lbl : (lbl[state.lang] || lbl.en || ""); }

    function calcTikTok() {
      const tk = state.tiktok;
      const L = t();
      const N = nt();
      const reg = PLATFORM_CONFIG.tiktok.regions[tk.region] || PLATFORM_CONFIG.tiktok.regions.us_std;
      const qty = Math.max(1, Math.round(tk.qty));
      const itemNet = Math.max(0, tk.price - tk.sellerDiscount);
      const orderGross = (tk.price + tk.buyerShip) * qty;
      const discountTotal = Math.min(tk.price, tk.sellerDiscount) * qty;
      const feeBase = (itemNet + tk.buyerShip) * qty;
      const referralFee = feeBase * reg.pct;
      const affiliateFee = (itemNet * qty) * (tk.affiliatePct / 100);
      const cogsTotal = tk.cogs * qty;
      const fulfillTotal = tk.fulfillCost * qty;
      const adTotal = tk.adSpend * qty;
      const preFx = Math.max(0, feeBase - referralFee - affiliateFee);
      const fxAmt = preFx * (tk.fx / 100);
      const net = feeBase - referralFee - affiliateFee - cogsTotal - fulfillTotal - adTotal - fxAmt;

      const rows = [
        { label: N.tkWfGross, note: `${qty} × $${(tk.price + tk.buyerShip).toFixed(2)}`, amt: orderGross, pct: 1, cls: "wf-sub" },
      ];
      if (discountTotal > 0) rows.push({ label: N.tkWfDisc, amt: -discountTotal, pct: orderGross ? -discountTotal / orderGross : 0, cls: "wf-neg" });
      rows.push({ label: `${N.tkWfRef} (${(reg.pct * 100).toFixed(0)}%)`, amt: -referralFee, pct: orderGross ? -referralFee / orderGross : 0, cls: "wf-fee" });
      if (affiliateFee > 0) rows.push({ label: `${N.tkWfAff} (${tk.affiliatePct}%)`, amt: -affiliateFee, pct: orderGross ? -affiliateFee / orderGross : 0, cls: "wf-fee" });
      if (cogsTotal > 0) rows.push({ label: N.tkWfCogs, amt: -cogsTotal, pct: orderGross ? -cogsTotal / orderGross : 0, cls: "wf-neg" });
      if (fulfillTotal > 0) rows.push({ label: N.tkWfFulfill, amt: -fulfillTotal, pct: orderGross ? -fulfillTotal / orderGross : 0, cls: "wf-neg" });
      if (adTotal > 0) rows.push({ label: N.tkWfAds, amt: -adTotal, pct: orderGross ? -adTotal / orderGross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${tk.fx}%)`, amt: -fxAmt, pct: orderGross ? -fxAmt / orderGross : 0, cls: "wf-neg" });
      rows.push({ label: N.tkWfNet, amt: net, pct: orderGross ? net / orderGross : 0, cls: "wf-final" });

      const marginPreAds = feeBase - referralFee - affiliateFee - cogsTotal - fulfillTotal - fxAmt;
      const beRoas = marginPreAds > 0 ? (feeBase / marginPreAds) : 0;
      const callouts = [];
      if (beRoas > 0) {
        callouts.push({
          type: net < 0 ? "amber" : "emerald",
          text: N.tkRoas(beRoas.toFixed(2), fmtUsd(marginPreAds / qty)),
        });
      }

      return {
        gross: orderGross,
        net,
        costs: cogsTotal + fulfillTotal + adTotal,
        fees: referralFee + affiliateFee,
        taxes: discountTotal + fxAmt,
        perUnitText: `${fmtUsd(net / qty)} ${L.perUnit}`,
        rows,
        callouts,
      };
    }

    function calcUpwork() {
      const u = state.upwork;
      const L = t();
      const N = nt();
      const gross = Math.max(0, u.amount);
      const feeRate = clampNum(u.feePct, 0, 15, 10) / 100;
      const svcFee = gross * feeRate;
      const connectsCost = Math.max(0, u.connects) * PLATFORM_CONFIG.upwork.connectUsd;
      const wdObj = PLATFORM_CONFIG.upwork.withdrawals[u.withdrawal] || PLATFORM_CONFIG.upwork.withdrawals.ach;
      const wdFee = gross > 0 ? wdObj.fee : 0;
      const preFx = Math.max(0, gross - svcFee - wdFee);
      const fxAmt = preFx * (u.fx / 100);
      const net = Math.max(0, gross - svcFee - connectsCost - wdFee - fxAmt);

      const rows = [
        { label: N.upWfGross, amt: gross, pct: 1, cls: "wf-sub" },
        { label: `${N.upWfFee} (${(feeRate * 100).toFixed(1)}%)`, amt: -svcFee, pct: gross ? -svcFee / gross : 0, cls: "wf-fee" },
      ];
      if (connectsCost > 0) rows.push({ label: `${N.upWfConn} (${u.connects} × $0.15)`, amt: -connectsCost, pct: gross ? -connectsCost / gross : 0, cls: "wf-neg" });
      if (wdFee > 0) rows.push({ label: N.upWfWd, amt: -wdFee, pct: gross ? -wdFee / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${u.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const denom = (1 - feeRate) * (1 - u.fx / 100);
      const reverseQuote = denom > 0 ? ((gross + connectsCost + wdFee * (1 - u.fx / 100)) / denom) : gross;
      const callouts = [];
      if (gross > 0) {
        callouts.push({
          type: "emerald",
          text: N.upRev(fmtUsd(gross), fmtUsd(reverseQuote)),
        });
      }

      return {
        gross,
        net,
        costs: connectsCost,
        fees: svcFee + wdFee,
        taxes: fxAmt,
        perUnitText: "",
        rows,
        callouts,
      };
    }

    function calcFiverr() {
      const f = state.fiverr;
      const L = t();
      const N = nt();
      const cfg = PLATFORM_CONFIG.fiverr;
      const qty = Math.max(1, Math.round(f.qty));
      const orderUnit = Math.max(0, f.price) + Math.max(0, f.extras);
      const gross = orderUnit * qty;
      const sellerFee = gross * cfg.sellerPct;
      const wdObj = cfg.withdrawals[f.withdrawal] || cfg.withdrawals.paypal;
      const wdFee = gross > 0 ? wdObj.fee : 0;
      const preFx = Math.max(0, gross - sellerFee - wdFee);
      const fxAmt = preFx * (f.fx / 100);
      const adsTotal = Math.max(0, f.ads);
      const net = Math.max(0, gross - sellerFee - adsTotal - wdFee - fxAmt);

      const buyerSmallFee = orderUnit > 0 && orderUnit < cfg.smallOrderThreshold ? cfg.smallOrderFee : 0;
      const buyerPaysUnit = orderUnit * (1 + cfg.buyerPct) + buyerSmallFee;
      const reversePrice = orderUnit > 0 ? (orderUnit / (1 - cfg.sellerPct)) : 0;

      const rows = [
        { label: N.fivWfGross, note: `${qty} × $${orderUnit.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
        { label: N.fivWfFee, amt: -sellerFee, pct: gross ? -sellerFee / gross : 0, cls: "wf-fee" },
      ];
      if (adsTotal > 0) rows.push({ label: N.fivWfAds, amt: -adsTotal, pct: gross ? -adsTotal / gross : 0, cls: "wf-neg" });
      if (wdFee > 0) rows.push({ label: N.upWfWd, amt: -wdFee, pct: gross ? -wdFee / gross : 0, cls: "wf-fee" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${f.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const callouts = [];
      if (orderUnit > 0) {
        callouts.push({
          type: "emerald",
          text: N.fivCallout(fmtUsd(buyerPaysUnit), buyerSmallFee > 0, fmtUsd(orderUnit), fmtUsd(reversePrice)),
        });
      }

      return {
        gross,
        net,
        costs: adsTotal,
        fees: sellerFee + wdFee,
        taxes: fxAmt,
        perUnitText: `${fmtUsd(net / qty)} ${L.perUnit}`,
        rows,
        callouts,
      };
    }

    function calcYouTube() {
      const y = state.youtube;
      const L = t();
      const N = nt();
      const isShorts = y.format === "shorts";
      const creatorShare = isShorts ? PLATFORM_CONFIG.youtube.shortsShare : PLATFORM_CONFIG.youtube.longFormShare;
      const ytCutRatio = 1 - creatorShare;
      const views = Math.max(0, y.views);
      const rpm = Math.max(0, y.rpm);
      const creatorAdSense = (views / 1000) * rpm;
      const grossAdRev = creatorShare > 0 ? (creatorAdSense / creatorShare) : 0;
      const ytCut = grossAdRev - creatorAdSense;
      const treatyObj = PLATFORM_CONFIG.steam.treaties.find(x => x.id === y.treaty) || PLATFORM_CONFIG.steam.treaties[0];
      const usShare = clampNum(y.usShare, 0, 100, 35) / 100;
      const w8Amt = creatorAdSense * usShare * treatyObj.rate;
      const preFx = Math.max(0, creatorAdSense - w8Amt);
      const fxAmt = preFx * (y.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: N.ytWfGross, note: `${views.toLocaleString()} views · $${rpm.toFixed(2)} RPM`, amt: grossAdRev, pct: 1, cls: "wf-sub" },
        { label: `${N.ytWfCut} (${(ytCutRatio * 100).toFixed(0)}%)`, amt: -ytCut, pct: grossAdRev ? -ytCut / grossAdRev : 0, cls: "wf-fee" },
        { label: `${N.ytWfCreator} (${(creatorShare * 100).toFixed(0)}%)`, amt: creatorAdSense, pct: grossAdRev ? creatorAdSense / grossAdRev : 0, cls: "wf-sub" },
      ];
      if (w8Amt > 0) rows.push({ label: `${N.ytWfW8} (${(treatyObj.rate * 100).toFixed(0)}% × ${y.usShare}%)`, amt: -w8Amt, pct: grossAdRev ? -w8Amt / grossAdRev : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${y.fx}%)`, amt: -fxAmt, pct: grossAdRev ? -fxAmt / grossAdRev : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: grossAdRev ? net / grossAdRev : 0, cls: "wf-final" });

      const callouts = [{
        type: "emerald",
        text: N.ytCallout(fmtUsd(net * 12)),
      }];

      return {
        gross: grossAdRev,
        net,
        costs: 0,
        fees: ytCut,
        taxes: w8Amt + fxAmt,
        perUnitText: views > 0 ? `$${(net / (views / 1000)).toFixed(2)} net / 1K views` : "",
        rows,
        callouts,
      };
    }

    function calcStripePaypal() {
      const sp = state.stripePaypal;
      const L = t();
      const N = nt();
      const presets = PLATFORM_CONFIG.stripePaypal.presets;
      const pr = presets[sp.preset] || presets.stripe_us;
      const qty = Math.max(1, Math.round(sp.qty));
      const unitAmt = Math.max(0, sp.amount);
      const gross = unitAmt * qty;
      const perTxFee = unitAmt > 0 ? Math.min(pr.cap, unitAmt * pr.pct + pr.flat) : 0;
      const procTotal = perTxFee * qty;
      const preFx = Math.max(0, gross - procTotal);
      const fxAmt = preFx * (sp.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const stripeUsUnitFee = unitAmt > 0 ? (unitAmt * 0.029 + 0.30) : 0;
      const paypalUsUnitFee = unitAmt > 0 ? (unitAmt * 0.0349 + 0.49) : 0;
      const fxFactor = Math.max(0.01, 1 - sp.fx / 100);
      const targetPreFx = unitAmt / fxFactor;
      let reverseUnit = unitAmt;
      if (unitAmt > 0 && pr.pct < 1) {
        const uncapped = (targetPreFx + pr.flat) / (1 - pr.pct);
        reverseUnit = (pr.cap < Infinity && uncapped * pr.pct + pr.flat >= pr.cap)
          ? (targetPreFx + pr.cap)
          : uncapped;
      }

      const rows = [
        { label: N.spWfGross, note: `${qty} × $${unitAmt.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
        { label: `${N.spWfProc} (${(pr.pct * 100).toFixed(2)}%${pr.flat > 0 ? ` + $${pr.flat.toFixed(2)}` : ""}${pr.cap < Infinity ? `, $${pr.cap} cap` : ""})`, amt: -procTotal, pct: gross ? -procTotal / gross : 0, cls: "wf-fee" },
      ];
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${sp.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const callouts = [];
      if (unitAmt > 0) {
        const diff = (paypalUsUnitFee - stripeUsUnitFee) * qty;
        callouts.push({
          type: "emerald",
          text: N.spCallout(fmtUsd(unitAmt), fmtUsd(reverseUnit), qty, fmtUsd(unitAmt), fmtUsd(diff)),
        });
      }

      return {
        gross,
        net,
        costs: 0,
        fees: procTotal,
        taxes: fxAmt,
        perUnitText: `${fmtUsd(net / qty)} ${L.perUnit}`,
        rows,
        callouts,
      };
    }

    function calcAmazon() {
      const a = state.amazon;
      const L = t();
      const P = pt();
      const cfg = window.NT_PRO_CONFIG.amazon;
      const catObj = cfg.categories[a.cat] || cfg.categories.std15;
      const fbaObj = cfg.fbaTiers[a.fbaTier] || cfg.fbaTiers.large16;
      const qty = Math.max(1, Math.round(a.qty));
      const gross = Math.max(0, a.price) * qty;
      const refUnit = a.price > 0 ? Math.max(cfg.minReferralUsd, a.price * catObj.pct) : 0;
      const refTotal = refUnit * qty;
      const fbaTotal = fbaObj.fee * qty;
      const storTotal = Math.max(0, a.storage) * qty;
      const cogsTotal = Math.max(0, a.cogs) * qty;
      const adsTotal = Math.max(0, a.ads) * qty;
      const preFx = Math.max(0, gross - refTotal - fbaTotal - storTotal);
      const fxAmt = preFx * (a.fx / 100);
      const net = gross - refTotal - fbaTotal - storTotal - cogsTotal - adsTotal - fxAmt;

      const rows = [
        { label: P.amzWfGross, note: `${qty} × $${a.price.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
        { label: `${P.amzWfRef} (${(catObj.pct * 100).toFixed(0)}%)`, amt: -refTotal, pct: gross ? -refTotal / gross : 0, cls: "wf-fee" },
        { label: `${P.amzWfFba} ($${fbaObj.fee.toFixed(2)}/u)`, amt: -fbaTotal, pct: gross ? -fbaTotal / gross : 0, cls: "wf-fee" },
      ];
      if (storTotal > 0) rows.push({ label: P.amzWfStor, amt: -storTotal, pct: gross ? -storTotal / gross : 0, cls: "wf-neg" });
      if (cogsTotal > 0) rows.push({ label: P.amzWfCogs, amt: -cogsTotal, pct: gross ? -cogsTotal / gross : 0, cls: "wf-neg" });
      if (adsTotal > 0) rows.push({ label: P.amzWfAds, amt: -adsTotal, pct: gross ? -adsTotal / gross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${a.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: P.amzWfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const preAdMargin = gross - refTotal - fbaTotal - storTotal - cogsTotal - fxAmt;
      const beAcos = gross > 0 && preAdMargin > 0 ? (preAdMargin / gross) * 100 : 0;
      const beRoas = preAdMargin > 0 ? gross / preAdMargin : 0;
      const callouts = [];
      if (beAcos > 0) {
        callouts.push({ type: net < 0 ? "amber" : "emerald", text: P.amzCallout(beAcos.toFixed(1), beRoas.toFixed(2)) });
      }
      return { gross, net, costs: cogsTotal + storTotal + adsTotal, fees: refTotal + fbaTotal, taxes: fxAmt, perUnitText: `${fmtUsd(net / qty)} ${L.perUnit}`, rows, callouts };
    }

    function calcEbay() {
      const e = state.ebay;
      const L = t();
      const P = pt();
      const cfg = window.NT_PRO_CONFIG.ebay;
      const catObj = cfg.categories[e.cat] || cfg.categories.std;
      const orderGross = Math.max(0, e.price) + Math.max(0, e.shipBuyer);
      const salesTaxAmt = orderGross * (e.buyerTax / 100);
      const feeBase = orderGross + salesTaxAmt;
      const fvf = feeBase <= cfg.thresholdUsd
        ? feeBase * catObj.pct
        : (cfg.thresholdUsd * catObj.pct + (feeBase - cfg.thresholdUsd) * cfg.aboveRate);
      const fixedFee = orderGross > 0 ? (orderGross > 10 ? 0.40 : 0.30) : 0;
      const promoFee = feeBase * (e.promoPct / 100);
      const preFx = Math.max(0, orderGross - fvf - fixedFee - promoFee);
      const fxAmt = preFx * (e.fx / 100);
      const net = orderGross - fvf - fixedFee - promoFee - Math.max(0, e.cogs) - Math.max(0, e.shipCost) - fxAmt;

      const rows = [
        { label: P.ebWfGross, amt: orderGross, pct: 1, cls: "wf-sub" },
        { label: `${P.ebWfFvf} (${(catObj.pct * 100).toFixed(1)}%)`, amt: -fvf, pct: orderGross ? -fvf / orderGross : 0, cls: "wf-fee" },
        { label: `${P.ebWfFixed} ($${fixedFee.toFixed(2)})`, amt: -fixedFee, pct: orderGross ? -fixedFee / orderGross : 0, cls: "wf-fee" },
      ];
      if (promoFee > 0) rows.push({ label: `${P.ebWfPromo} (${e.promoPct}%)`, amt: -promoFee, pct: orderGross ? -promoFee / orderGross : 0, cls: "wf-fee" });
      if (e.cogs > 0) rows.push({ label: P.ebWfCogs, amt: -e.cogs, pct: orderGross ? -e.cogs / orderGross : 0, cls: "wf-neg" });
      if (e.shipCost > 0) rows.push({ label: P.ebWfLabel, amt: -e.shipCost, pct: orderGross ? -e.shipCost / orderGross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${e.fx}%)`, amt: -fxAmt, pct: orderGross ? -fxAmt / orderGross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: orderGross ? net / orderGross : 0, cls: "wf-final" });

      const callouts = orderGross > 0 ? [{ type: "emerald", text: P.ebCallout(fmtUsd(feeBase)) }] : [];
      return { gross: orderGross, net, costs: Math.max(0, e.cogs) + Math.max(0, e.shipCost), fees: fvf + fixedFee + promoFee, taxes: fxAmt, perUnitText: "", rows, callouts };
    }

    function calcShopify() {
      const sh = state.shopify;
      const L = t();
      const P = pt();
      const plans = window.NT_PRO_CONFIG.shopify.plans;
      const pl = plans[sh.plan] || plans.basic_y;
      const orders = Math.max(1, Math.round(sh.orders));
      const gross = Math.max(0, sh.aov) * orders;
      const procFee = sh.gateway === "sp" ? (gross * pl.spPct + orders * pl.spFlat) : (gross * 0.029 + orders * 0.30);
      const thirdFee = sh.gateway === "3rd" ? (gross * pl.thirdPct) : 0;
      const cogsTotal = Math.max(0, sh.cogs) * orders;
      const appsTotal = Math.max(0, sh.apps);
      const preFx = Math.max(0, gross - procFee - thirdFee);
      const fxAmt = preFx * (sh.fx / 100);
      const net = gross - pl.monthly - procFee - thirdFee - cogsTotal - appsTotal - fxAmt;

      const rows = [
        { label: P.shWfGross, note: `${orders} × $${sh.aov.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
        { label: P.shWfPlan, amt: -pl.monthly, pct: gross ? -pl.monthly / gross : 0, cls: "wf-fee" },
        { label: `${P.shWfProc} (${((sh.gateway === "sp" ? pl.spPct : 0.029) * 100).toFixed(1)}% + $0.30)`, amt: -procFee, pct: gross ? -procFee / gross : 0, cls: "wf-fee" },
      ];
      if (thirdFee > 0) rows.push({ label: `${P.shWfThird} (${(pl.thirdPct * 100).toFixed(1)}%)`, amt: -thirdFee, pct: gross ? -thirdFee / gross : 0, cls: "wf-fee" });
      if (cogsTotal > 0) rows.push({ label: P.shWfCogs, amt: -cogsTotal, pct: gross ? -cogsTotal / gross : 0, cls: "wf-neg" });
      if (appsTotal > 0) rows.push({ label: P.shWfApps, amt: -appsTotal, pct: gross ? -appsTotal / gross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${sh.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const cBasic = 29 + gross * 0.029;
      const cGrow = 79 + gross * 0.027;
      const cAdv = 299 + gross * 0.025;
      const bestName = cAdv < cGrow && cAdv < cBasic ? "Advanced ($299/mo)" : (cGrow < cBasic ? "Grow ($79/mo)" : "Basic ($29/mo)");
      const callouts = gross > 0 ? [{ type: "emerald", text: P.shCallout(bestName) }] : [];
      return { gross, net, costs: cogsTotal + appsTotal, fees: pl.monthly + procFee + thirdFee, taxes: fxAmt, perUnitText: `${fmtUsd(net / orders)} ${L.perUnit}`, rows, callouts };
    }

    function calcTwitch() {
      const tw = state.twitch;
      const L = t();
      const P = pt();
      const cfg = window.NT_PRO_CONFIG.twitch;
      const spObj = cfg.splits[tw.split] || cfg.splits.std50;
      const subsGross = Math.max(0, tw.subs) * Math.max(0, tw.subPrice);
      const preFee = subsGross * (tw.preTax / 100);
      const subsNetPool = Math.max(0, subsGross - preFee);
      const twitchCut = subsNetPool * (1 - spObj.share);
      const subsCreator = subsNetPool * spObj.share;
      const bitsRev = Math.max(0, tw.bits) * cfg.bitUsd;
      const adsRev = Math.max(0, tw.ads);
      const gross = subsGross + bitsRev + adsRev;
      const creatorPreTax = subsCreator + bitsRev + adsRev;
      const treatyObj = PLATFORM_CONFIG.steam.treaties.find(x => x.id === tw.treaty) || PLATFORM_CONFIG.steam.treaties[0];
      const w8Amt = creatorPreTax * (clampNum(tw.usShare, 0, 100, 45) / 100) * treatyObj.rate;
      const preFx = Math.max(0, creatorPreTax - w8Amt);
      const fxAmt = preFx * (tw.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: P.twWfSubs, note: `${tw.subs} × $${tw.subPrice.toFixed(2)}`, amt: subsGross, pct: gross ? subsGross / gross : 0, cls: "wf-sub" },
      ];
      if (preFee > 0) rows.push({ label: `${P.twWfPre} (${tw.preTax}%)`, amt: -preFee, pct: gross ? -preFee / gross : 0, cls: "wf-neg" });
      rows.push({ label: `${P.twWfCut} (${((1 - spObj.share) * 100).toFixed(0)}%)`, amt: -twitchCut, pct: gross ? -twitchCut / gross : 0, cls: "wf-fee" });
      if (bitsRev > 0) rows.push({ label: P.twWfBits, amt: bitsRev, pct: gross ? bitsRev / gross : 0, cls: "wf-sub" });
      if (adsRev > 0) rows.push({ label: P.twWfAds, amt: adsRev, pct: gross ? adsRev / gross : 0, cls: "wf-sub" });
      if (w8Amt > 0) rows.push({ label: `${P.twWfW8} (${(treatyObj.rate * 100).toFixed(0)}% × ${tw.usShare}%)`, amt: -w8Amt, pct: gross ? -w8Amt / gross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${tw.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const callouts = [{ type: "emerald", text: P.twCallout(fmtUsd(net * 12)) }];
      return { gross, net, costs: 0, fees: twitchCut, taxes: preFee + w8Amt + fxAmt, perUnitText: "", rows, callouts };
    }

    function calcAppStore() {
      const a = state.appstore;
      const L = t();
      const P = pt();
      const cfg = window.NT_PRO_CONFIG.appstore;
      const tObj = cfg.tiers[a.tier] || cfg.tiers.small15;
      const units = Math.max(0, Math.round(a.units));
      const gross = Math.max(0, a.price) * units;
      const vatAmt = a.vat > 0 ? gross * (a.vat / (100 + a.vat)) : 0;
      const afterVat = gross - vatAmt;
      const refAmt = afterVat * (a.refund / 100);
      const netRevBase = Math.max(0, afterVat - refAmt);
      const storeCut = netRevBase * tObj.pct;
      const postStore = netRevBase - storeCut;
      const treatyObj = PLATFORM_CONFIG.steam.treaties.find(x => x.id === a.treaty) || PLATFORM_CONFIG.steam.treaties[0];
      const w8Amt = postStore * (clampNum(a.usShare, 0, 100, 40) / 100) * treatyObj.rate;
      const preFx = Math.max(0, postStore - w8Amt);
      const fxAmt = preFx * (a.fx / 100);
      const net = Math.max(0, preFx - fxAmt);

      const rows = [
        { label: P.asWfGross, note: `${units.toLocaleString()} × $${a.price.toFixed(2)}`, amt: gross, pct: 1, cls: "wf-sub" },
      ];
      if (vatAmt > 0) rows.push({ label: `${P.asWfVat} (${a.vat}%)`, amt: -vatAmt, pct: gross ? -vatAmt / gross : 0, cls: "wf-neg" });
      if (refAmt > 0) rows.push({ label: `${P.asWfRef} (${a.refund}%)`, amt: -refAmt, pct: gross ? -refAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: `${P.asWfCut} (${(tObj.pct * 100).toFixed(0)}%)`, amt: -storeCut, pct: gross ? -storeCut / gross : 0, cls: "wf-fee" });
      if (w8Amt > 0) rows.push({ label: `${P.asWfW8} (${(treatyObj.rate * 100).toFixed(0)}% × ${a.usShare}%)`, amt: -w8Amt, pct: gross ? -w8Amt / gross : 0, cls: "wf-neg" });
      if (fxAmt > 0) rows.push({ label: `${L.wfFx} (${a.fx}%)`, amt: -fxAmt, pct: gross ? -fxAmt / gross : 0, cls: "wf-neg" });
      rows.push({ label: L.wfNet, amt: net, pct: gross ? net / gross : 0, cls: "wf-final" });

      const callouts = [{ type: "emerald", text: P.asCallout(fmtUsd(gross * 12)) }];
      return { gross, net, costs: 0, fees: storeCut, taxes: vatAmt + refAmt + w8Amt + fxAmt, perUnitText: units > 0 ? `${fmtUsd(net / units)} ${L.perUnit}` : "", rows, callouts };
    }

    // =========================================================================
    // 7. STEAM STORE URL IMPORTER (LIVE /api/steam + BUILT-IN DEMOS)
    // =========================================================================
    function parseSteamAppId(raw) {
      const str = String(raw || "").trim();
      if (/^\d{1,8}$/.test(str)) return str;
      const m = str.match(/store\.steampowered\.com\/app\/(\d{1,8})/i);
      return m ? m[1] : null;
    }

    function applySteamGame(game) {
      state.steam.loadedGame = game;
      if (!game.isFree && game.usPriceUsd > 0) {
        state.steam.price = game.usPriceUsd;
      }
      if (!game.isFree && typeof game.estimatedRegionalDiscount === "number") {
        state.steam.regDiscount = game.estimatedRegionalDiscount;
      }
      if (!game.isFree && !game.comingSoon && game.steamReviews > 0) {
        state.steam.manualUnitsOverride = false;
        state.steam.promoDiscount = 15;
        state.steam.units = Math.round(game.steamReviews * state.steam.multiplier);
      }
      renderSteamGameCard();
      renderInputs();
      renderResults();
    }

    async function fetchSteamGame(inputVal, forceDemo) {
      const L = t();
      const msgEl = document.getElementById("steam-fetch-msg");
      const btn = document.getElementById("steam-fetch-btn");
      const appid = parseSteamAppId(inputVal);

      if (!appid) {
        msgEl.innerHTML = `<div class="alert alert-rose">${escapeHtml(L.steamErrInvalid)}</div>`;
        return;
      }

      msgEl.innerHTML = "";
      if (forceDemo && DEMO_STEAM_GAMES[appid]) {
        applySteamGame(DEMO_STEAM_GAMES[appid]);
        return;
      }

      btn.disabled = true;
      btn.textContent = L.steamFetching;

      try {
        const res = await fetch(`/api/steam?appid=${encodeURIComponent(appid)}`, {
          headers: { "Accept": "application/json" },
        });
        let data = null;
        try { data = await res.json(); } catch {}
        if (res.ok && data && data.ok) {
          applySteamGame(data);
        } else if (DEMO_STEAM_GAMES[appid] && (res.status === 0 || res.status >= 500 || res.status === 404)) {
          applySteamGame(DEMO_STEAM_GAMES[appid]);
        } else if (res.status === 429) {
          const rateLimitMsgs = {
            en: "Too many requests right now. Please wait 10 seconds and try again.",
            zh: "请求过于频繁，请等待 10 秒后再试。",
            ja: "リクエストが多すぎます。10秒ほど待ってから再試行してください。",
            de: "Zu viele Anfragen. Bitte warten Sie 10 Sekunden und versuchen Sie es erneut.",
            es: "Demasiadas solicitudes. Espera 10 segundos e inténtalo de nuevo.",
            fr: "Trop de requêtes. Veuillez patienter 10 secondes avant de réessayer.",
          };
          msgEl.innerHTML = `<div class="alert alert-amber">${escapeHtml(rateLimitMsgs[state.lang] || rateLimitMsgs.en)}</div>`;
        } else {
          msgEl.innerHTML = `<div class="alert alert-amber">${escapeHtml((data && data.error) || L.steamErrNotFound)}</div>`;
        }
      } catch {
        if (DEMO_STEAM_GAMES[appid]) {
          applySteamGame(DEMO_STEAM_GAMES[appid]);
        } else {
          msgEl.innerHTML = `<div class="alert alert-amber">${escapeHtml(L.steamErrOffline)}</div>`;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = L.steamFetchBtn;
      }
    }

    function renderSteamGameCard() {
      const card = document.getElementById("steam-game-card");
      const game = state.steam.loadedGame;
      const L = t();
      if (!game) {
        card.classList.remove("show");
        card.innerHTML = "";
        return;
      }
      card.classList.add("show");
      const imgHtml = isSafeSteamImg(game.headerImage)
        ? `<img class="steam-game-img" src="${escapeHtml(game.headerImage)}" alt="${escapeHtml(game.name)}">`
        : "";
      const rp = game.regionalPrices || {};
      const chips = [];
      if (rp.US && rp.US.formatted) chips.push(`US ${rp.US.formatted}`);
      if (rp.EU && rp.EU.formatted) chips.push(`EU ${rp.EU.formatted}`);
      if (rp.CN && rp.CN.formatted) chips.push(`CN ${rp.CN.formatted}`);
      if (rp.BR && rp.BR.formatted) chips.push(`BR ${rp.BR.formatted}`);

      let warnHtml = "";
      if (game.isFree) {
        warnHtml = `<div class="alert alert-amber">${escapeHtml(L.steamF2pWarn)}</div>`;
      } else if (game.comingSoon) {
        warnHtml = `<div class="alert alert-slate">${escapeHtml(L.steamSoonWarn)}</div>`;
      }

      const boxleiterHtml = (!game.isFree && !game.comingSoon && game.steamReviews > 0) ? `
        <div class="steam-boxleiter-grid">
          <div class="form-field">
            <label class="field-label">
              <span class="field-label-left">${escapeHtml(L.steamMultLbl)} <span class="tip-btn" data-tip="${escapeHtml(L.steamMultTip)}">?</span></span>
              <span class="num">${state.steam.multiplier}x</span>
            </label>
            <input type="range" id="bx-mult" min="15" max="65" step="1" value="${state.steam.multiplier}">
          </div>
          <div class="form-field">
            <label class="field-label">
              <span class="field-label-left">${escapeHtml(L.steamPromoLbl)} <span class="tip-btn" data-tip="${escapeHtml(L.steamPromoTip)}">?</span></span>
              <span class="num">${state.steam.promoDiscount}%</span>
            </label>
            <input type="range" id="bx-promo" min="0" max="60" step="1" value="${state.steam.promoDiscount}">
          </div>
        </div>
      ` : "";

      card.innerHTML = `
        <div class="steam-game-top">
          ${imgHtml}
          <div class="steam-game-meta">
            <div class="steam-game-name">${escapeHtml(game.name)} <span style="font-weight:500;color:var(--subtle);font-size:12px;">(#${escapeHtml(game.appid)})</span></div>
            <div class="steam-game-sub">
              ${escapeHtml(game.releaseDate || "")}
              ${game.steamReviews > 0 ? ` · ${game.steamReviews.toLocaleString()} ${escapeHtml(L.steamReviewsLbl)} (${game.positivePct}%+)` : ""}
            </div>
            ${chips.length ? `<div class="steam-price-chips">${chips.map(c => `<span class="price-chip">${escapeHtml(c)}</span>`).join("")}</div>` : ""}
          </div>
        </div>
        ${warnHtml}
        ${boxleiterHtml}
      `;

      const multEl = document.getElementById("bx-mult");
      if (multEl) {
        multEl.addEventListener("input", () => {
          state.steam.multiplier = clampNum(multEl.value, 15, 65, 32);
          state.steam.units = Math.round(game.steamReviews * state.steam.multiplier);
          renderSteamGameCard();
          const uInput = document.getElementById("inp-steam-units");
          if (uInput) uInput.value = state.steam.units;
          renderResults();
        });
      }
      const promoEl = document.getElementById("bx-promo");
      if (promoEl) {
        promoEl.addEventListener("input", () => {
          state.steam.promoDiscount = clampNum(promoEl.value, 0, 60, 15);
          renderSteamGameCard();
          renderResults();
        });
      }
    }

    // =========================================================================
    // 8. DYNAMIC INPUTS & RESULTS RENDERING
    // =========================================================================
    function renderPlatformTabs() {
      const bar = document.getElementById("platform-bar");
      const featured = PLATFORMS.filter(p => p.featured);
      let visible = featured.slice(0, 6);
      if (!visible.some(p => p.id === state.platform)) {
        const activePlat = PLATFORMS.find(p => p.id === state.platform);
        if (activePlat) visible = [...visible.slice(0, 5), activePlat];
      }
      const moreLabel = pt().allToolsBtn || nt().allTools;
      bar.innerHTML = visible.map(p => `
        <button type="button" class="platform-tab ${state.platform === p.id ? "active" : ""}" data-plat="${p.id}">
          <span>${escapeHtml(p.label)}</span>
          ${p.tag ? `<span class="tab-tag">${escapeHtml(p.tag)}</span>` : ""}
        </button>
      `).join("") + `<button type="button" class="platform-tab-more" id="platform-more-btn">${escapeHtml(moreLabel)}</button>`;

      bar.querySelectorAll(".platform-tab").forEach(btn => {
        btn.addEventListener("click", () => {
          state.platform = btn.getAttribute("data-plat");
          renderAll();
        });
      });
      const moreBtn = document.getElementById("platform-more-btn");
      if (moreBtn) {
        moreBtn.addEventListener("click", () => {
          const dir = document.getElementById("all-calculators") || document.querySelector(".calc-directory");
          if (dir) dir.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    }

    function renderInputs() {
      const L = t();
      const box = document.getElementById("inputs-container");
      const steamImp = document.getElementById("steam-importer");
      const adv = state.mode === "advanced";

      steamImp.style.display = state.platform === "steam" ? "block" : "none";

      if (state.platform === "steam") {
        const s = state.steam;
        const treatyOpts = PLATFORM_CONFIG.steam.treaties.map(tr =>
          `<option value="${tr.id}" ${s.treaty === tr.id ? "selected" : ""}>${escapeHtml(tr.label[state.lang] || tr.label.en)}</option>`
        ).join("");
        const regSum = s.mixUs + s.mixEu + s.mixCn + s.mixRow;

        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-steam-price">${escapeHtml(L.usPrice)}</label>
              <input type="number" id="inp-steam-price" min="0" max="1000" step="0.01" value="${s.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-steam-units">${escapeHtml(L.unitsSold)}</label>
              <input type="number" id="inp-steam-units" min="0" max="50000000" step="100" value="${s.units}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-steam-treaty">
                <span class="field-label-left">${escapeHtml(L.taxResidency)} <span class="tip-btn" data-tip="${escapeHtml(L.taxResTip)}">?</span></span>
              </label>
              <select id="inp-steam-treaty">${treatyOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="region-box">
              <div class="section-subhead">
                <span>${escapeHtml(L.regionMix)}</span>
                <span class="region-sum-badge num" id="region-sum-badge">${regSum}%</span>
              </div>
              <div class="region-sliders">
                <div class="form-field">
                  <label class="field-label"><span>${escapeHtml(L.regUs)}</span><span class="num" id="lbl-mixUs">${s.mixUs}%</span></label>
                  <input type="range" id="sl-mixUs" min="0" max="100" value="${s.mixUs}">
                </div>
                <div class="form-field">
                  <label class="field-label"><span>${escapeHtml(L.regEu)}</span><span class="num" id="lbl-mixEu">${s.mixEu}%</span></label>
                  <input type="range" id="sl-mixEu" min="0" max="100" value="${s.mixEu}">
                </div>
                <div class="form-field">
                  <label class="field-label"><span>${escapeHtml(L.regCn)}</span><span class="num" id="lbl-mixCn">${s.mixCn}%</span></label>
                  <input type="range" id="sl-mixCn" min="0" max="100" value="${s.mixCn}">
                </div>
                <div class="form-field">
                  <label class="field-label"><span>${escapeHtml(L.regRow)}</span><span class="num" id="lbl-mixRow">${s.mixRow}%</span></label>
                  <input type="range" id="sl-mixRow" min="0" max="100" value="${s.mixRow}">
                </div>
              </div>
            </div>
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-steam-regd">${escapeHtml(L.regDiscount)}</label>
                <input type="number" id="inp-steam-regd" min="0" max="70" step="1" value="${s.regDiscount}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-steam-vat">${escapeHtml(L.vatRate)}</label>
                <input type="number" id="inp-steam-vat" min="0" max="30" step="0.5" value="${s.vat}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-steam-ref">${escapeHtml(L.refundRate)}</label>
                <input type="number" id="inp-steam-ref" min="0" max="50" step="0.5" value="${s.refund}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-steam-cb">${escapeHtml(L.chargebackRate)}</label>
                <input type="number" id="inp-steam-cb" min="0" max="10" step="0.1" value="${s.chargeback}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-steam-promo">${escapeHtml(L.steamPromoLbl)}</label>
                <input type="number" id="inp-steam-promo" min="0" max="75" step="1" value="${s.promoDiscount}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-steam-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-steam-fx" min="0" max="10" step="0.1" value="${s.fx}">
              </div>
            </div>
          </div>` : ""}
        `;

        bindInput("inp-steam-price", v => { state.steam.price = clampNum(v, 0, 1000, 19.99); });
        bindInput("inp-steam-units", v => { state.steam.units = Math.round(clampNum(v, 0, 50000000, 0)); });
        bindInput("inp-steam-treaty", v => { state.steam.treaty = v; }, "change");

        if (adv) {
          ["mixUs", "mixEu", "mixCn", "mixRow"].forEach(key => {
            const el = document.getElementById("sl-" + key);
            if (!el) return;
            el.addEventListener("input", () => {
              setSteamRegionMix(key, el.value);
              ["mixUs", "mixEu", "mixCn", "mixRow"].forEach(k => {
                const sEl = document.getElementById("sl-" + k);
                const lEl = document.getElementById("lbl-" + k);
                if (sEl) sEl.value = state.steam[k];
                if (lEl) lEl.textContent = state.steam[k] + "%";
              });
              const rEl = document.getElementById("inp-steam-regd");
              const vEl = document.getElementById("inp-steam-vat");
              if (rEl) rEl.value = state.steam.regDiscount;
              if (vEl) vEl.value = state.steam.vat;
              const sumEl = document.getElementById("region-sum-badge");
              if (sumEl) sumEl.textContent = (state.steam.mixUs + state.steam.mixEu + state.steam.mixCn + state.steam.mixRow) + "%";
              renderResults();
            });
          });
          bindInput("inp-steam-regd", v => { state.steam.regDiscount = clampNum(v, 0, 70, 22); });
          bindInput("inp-steam-vat", v => { state.steam.vat = clampNum(v, 0, 30, 12); });
          bindInput("inp-steam-ref", v => { state.steam.refund = clampNum(v, 0, 50, 12); });
          bindInput("inp-steam-cb", v => { state.steam.chargeback = clampNum(v, 0, 10, 0.5); });
          bindInput("inp-steam-promo", v => { state.steam.promoDiscount = clampNum(v, 0, 75, 0); });
          bindInput("inp-steam-fx", v => { state.steam.fx = clampNum(v, 0, 10, 1.5); });
        }
      } else if (state.platform === "etsy") {
        const e = state.etsy;
        const countryNamesI18n = {
          zh: { US: "美国", UK: "英国", CA: "加拿大", DE: "德国", FR: "法国", IT: "意大利", ES: "西班牙", AT: "奥地利", AU: "澳大利亚", NZ: "新西兰", IN: "印度", TR: "土耳其" },
          ja: { US: "アメリカ", UK: "イギリス", CA: "カナダ", DE: "ドイツ", FR: "フランス", IT: "イタリア", ES: "スペイン", AT: "オーストリア", AU: "オーストラリア", NZ: "ニュージーランド", IN: "インド", TR: "トルコ" },
          de: { US: "USA", UK: "Vereinigtes Königreich", CA: "Kanada", DE: "Deutschland", FR: "Frankreich", IT: "Italien", ES: "Spanien", AT: "Österreich", AU: "Australien", NZ: "Neuseeland", IN: "Indien", TR: "Türkei" },
          es: { US: "Estados Unidos", UK: "Reino Unido", CA: "Canadá", DE: "Alemania", FR: "Francia", IT: "Italia", ES: "España", AT: "Austria", AU: "Australia", NZ: "Nueva Zelanda", IN: "India", TR: "Turquía" },
          fr: { US: "États-Unis", UK: "Royaume-Uni", CA: "Canada", DE: "Allemagne", FR: "France", IT: "Italie", ES: "Espagne", AT: "Autriche", AU: "Australie", NZ: "Nouvelle-Zélande", IN: "Inde", TR: "Turquie" },
        };
        const regLbl = ({ en: "Reg", zh: "监管费", ja: "規制費", de: "Reg.", es: "Reg.", fr: "Rég." })[state.lang] || "Reg";
        const countryOpts = PLATFORM_CONFIG.etsy.countries.map(c => {
          const locName = (countryNamesI18n[state.lang] && countryNamesI18n[state.lang][c.code]) || c.name;
          return `<option value="${c.code}" ${e.country === c.code ? "selected" : ""}>${escapeHtml(locName)} (${(c.procPct*100).toFixed(1)}% + $${c.procFlat.toFixed(2)}${c.regPct ? `, ${regLbl} ${(c.regPct*100).toFixed(2)}%` : ""})</option>`;
        }).join("");
        const modeLbls = {
          en: ["Calculate Fees & Profit", "Target Profit Pricing"],
          zh: ["计算费用与利润", "按目标利润倒推售价"],
          ja: ["手数料・利益を計算", "目標利益から価格逆算"],
          de: ["Gebühren & Gewinn", "Zielgewinn-Preis"],
          es: ["Calcular Comisiones", "Precio por Beneficio"],
          fr: ["Calculer Frais & Profit", "Prix par Marge Cible"],
        };
        const mL = modeLbls[state.lang] || modeLbls.en;
        const isRev = e.calcMode === "reverse";
        box.innerHTML = `
          <div class="submode-tabs" role="tablist">
            <button type="button" class="submode-btn ${!isRev ? "active" : ""}" id="etsy-mode-profit">${escapeHtml(mL[0])}</button>
            <button type="button" class="submode-btn ${isRev ? "active" : ""}" id="etsy-mode-reverse">${escapeHtml(mL[1])}</button>
          </div>
          <div class="form-grid">
            ${isRev ? `
            <div class="form-field full">
              <label class="field-label" for="inp-etsy-target-top">${escapeHtml(L.etsyTargetProfit)}</label>
              <input type="number" id="inp-etsy-target-top" min="0" max="10000" step="1" value="${e.targetProfit}">
              <div class="quick-pills">
                <button type="button" class="quick-pill" data-etsy-target="10">$10</button>
                <button type="button" class="quick-pill" data-etsy-target="25">$25</button>
                <button type="button" class="quick-pill" data-etsy-target="50">$50</button>
                <button type="button" class="quick-pill" data-etsy-target="100">$100</button>
              </div>
            </div>` : `
            <div class="form-field">
              <label class="field-label" for="inp-etsy-price">${escapeHtml(L.etsyPrice)}</label>
              <input type="number" id="inp-etsy-price" min="0" max="50000" step="0.5" value="${e.price}">
              <div class="quick-pills">
                <button type="button" class="quick-pill" data-etsy-price="10">$10</button>
                <button type="button" class="quick-pill" data-etsy-price="25">$25</button>
                <button type="button" class="quick-pill" data-etsy-price="50">$50</button>
                <button type="button" class="quick-pill" data-etsy-price="100">$100</button>
              </div>
            </div>`}
            <div class="form-field">
              <label class="field-label" for="inp-etsy-ship">${escapeHtml(L.etsyShipBuyer)}</label>
              <input type="number" id="inp-etsy-ship" min="0" max="5000" step="0.5" value="${e.shipBuyer}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-etsy-cost">${escapeHtml(L.etsyCost)}</label>
              <input type="number" id="inp-etsy-cost" min="0" max="50000" step="0.5" value="${e.cost}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-etsy-label">${escapeHtml(L.etsyShipLabel)}</label>
              <input type="number" id="inp-etsy-label" min="0" max="5000" step="0.5" value="${e.shipLabel}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-etsy-country">${escapeHtml(L.etsyCountry)}</label>
              <select id="inp-etsy-country">${countryOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-etsy-qty">${escapeHtml(L.etsyQty)}</label>
                <input type="number" id="inp-etsy-qty" min="1" max="100000" step="1" value="${e.qty}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-etsy-off">${escapeHtml(L.etsyOffsite)}</label>
                <select id="inp-etsy-off">
                  <option value="none" ${e.offsite === "none" ? "selected" : ""}>${escapeHtml(L.etsyOffNone)}</option>
                  <option value="15" ${e.offsite === "15" ? "selected" : ""}>${escapeHtml(L.etsyOff15)}</option>
                  <option value="12" ${e.offsite === "12" ? "selected" : ""}>${escapeHtml(L.etsyOff12)}</option>
                </select>
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-etsy-btax">${escapeHtml(L.etsyBuyerTax)}</label>
                <input type="number" id="inp-etsy-btax" min="0" max="30" step="0.5" value="${e.buyerTax}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-etsy-ads">${escapeHtml(L.etsyAdBudget)}</label>
                <input type="number" id="inp-etsy-ads" min="0" max="100000" step="1" value="${e.ads}">
              </div>
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-etsy-conv" ${e.conv ? "checked" : ""}> ${escapeHtml(L.etsyConv)}</label>
              </div>
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-etsy-vatf" ${e.vatOnFees ? "checked" : ""}> ${escapeHtml(L.etsyVatOnFees)}</label>
              </div>
              ${!isRev ? `
              <div class="form-field full">
                <label class="field-label" for="inp-etsy-target">${escapeHtml(L.etsyTargetProfit)}</label>
                <input type="number" id="inp-etsy-target" min="0" max="10000" step="1" value="${e.targetProfit}">
              </div>` : ""}
            </div>
          </div>` : ""}
        `;
        const mProfitBtn = document.getElementById("etsy-mode-profit");
        const mRevBtn = document.getElementById("etsy-mode-reverse");
        if (mProfitBtn) mProfitBtn.addEventListener("click", () => { state.etsy.calcMode = "profit"; renderInputs(); renderResults(); });
        if (mRevBtn) mRevBtn.addEventListener("click", () => { state.etsy.calcMode = "reverse"; renderInputs(); renderResults(); });
        box.querySelectorAll("[data-etsy-price]").forEach(btn => {
          btn.addEventListener("click", () => {
            state.etsy.price = Number(btn.getAttribute("data-etsy-price"));
            const inp = document.getElementById("inp-etsy-price");
            if (inp) inp.value = state.etsy.price;
            renderResults();
          });
        });
        box.querySelectorAll("[data-etsy-target]").forEach(btn => {
          btn.addEventListener("click", () => {
            state.etsy.targetProfit = Number(btn.getAttribute("data-etsy-target"));
            const inp = document.getElementById("inp-etsy-target-top");
            if (inp) inp.value = state.etsy.targetProfit;
            renderResults();
          });
        });
        bindInput("inp-etsy-price", v => { state.etsy.price = clampNum(v, 0, 50000, 0); });
        bindInput("inp-etsy-target-top", v => { state.etsy.targetProfit = clampNum(v, 0, 10000, 0); });
        bindInput("inp-etsy-ship", v => { state.etsy.shipBuyer = clampNum(v, 0, 5000, 0); });
        bindInput("inp-etsy-cost", v => { state.etsy.cost = clampNum(v, 0, 50000, 0); });
        bindInput("inp-etsy-label", v => { state.etsy.shipLabel = clampNum(v, 0, 5000, 0); });
        bindInput("inp-etsy-country", v => { state.etsy.country = v; }, "change");
        if (adv) {
          bindInput("inp-etsy-qty", v => { state.etsy.qty = Math.round(clampNum(v, 1, 100000, 1)); });
          bindInput("inp-etsy-off", v => { state.etsy.offsite = v; }, "change");
          bindInput("inp-etsy-btax", v => { state.etsy.buyerTax = clampNum(v, 0, 30, 0); });
          bindInput("inp-etsy-ads", v => { state.etsy.ads = clampNum(v, 0, 100000, 0); });
          bindCheck("inp-etsy-conv", c => { state.etsy.conv = c; });
          bindCheck("inp-etsy-vatf", c => { state.etsy.vatOnFees = c; });
          bindInput("inp-etsy-target", v => { state.etsy.targetProfit = clampNum(v, 0, 10000, 0); });
        }
      } else if (state.platform === "roblox") {
        const r = state.roblox;
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field full">
              <label class="field-label" for="inp-rbx-amt">${escapeHtml(L.rbxAmount)}</label>
              <input type="number" id="inp-rbx-amt" min="0" max="500000000" step="10000" value="${r.robux}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-rbx-tier">${escapeHtml(L.rbxTier)}</label>
              <select id="inp-rbx-tier">
                <option value="std" ${r.tier === "std" ? "selected" : ""}>${escapeHtml(L.rbxStd)}</option>
                <option value="leg" ${r.tier === "leg" ? "selected" : ""}>${escapeHtml(L.rbxLeg)}</option>
                <option value="high" ${r.tier === "high" ? "selected" : ""}>${escapeHtml(L.rbx18)}</option>
              </select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-rbx-split">${escapeHtml(L.rbxTeamSplit)}</label>
                <input type="number" id="inp-rbx-split" min="1" max="100" step="1" value="${r.teamSplit}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-rbx-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-rbx-fx" min="0" max="10" step="0.1" value="${r.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-rbx-amt", v => { state.roblox.robux = Math.round(clampNum(v, 0, 500000000, 0)); });
        bindInput("inp-rbx-tier", v => { state.roblox.tier = v; }, "change");
        if (adv) {
          bindInput("inp-rbx-split", v => { state.roblox.teamSplit = clampNum(v, 1, 100, 100); });
          bindInput("inp-rbx-fx", v => { state.roblox.fx = clampNum(v, 0, 10, 1); });
        }
      } else if (state.platform === "gumroad") {
        const g = state.gumroad;
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-gum-price">${escapeHtml(L.gumPrice)}</label>
              <input type="number" id="inp-gum-price" min="0" max="50000" step="1" value="${g.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-gum-sales">${escapeHtml(L.gumSales)}</label>
              <input type="number" id="inp-gum-sales" min="0" max="1000000" step="10" value="${g.sales}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-gum-chan">${escapeHtml(L.gumChannel)}</label>
              <select id="inp-gum-chan">
                <option value="direct" ${g.channel === "direct" ? "selected" : ""}>${escapeHtml(L.gumDirect)}</option>
                <option value="directHigh" ${g.channel === "directHigh" ? "selected" : ""}>${escapeHtml(L.gumDirectHigh)}</option>
                <option value="discover" ${g.channel === "discover" ? "selected" : ""}>${escapeHtml(L.gumDiscover)}</option>
                <option value="own" ${g.channel === "own" ? "selected" : ""}>${escapeHtml(L.gumOwn)}</option>
              </select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-gum-card" ${g.cardFee ? "checked" : ""}> ${escapeHtml(L.gumCard)}</label>
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-gum-ref">${escapeHtml(L.refundRate)}</label>
                <input type="number" id="inp-gum-ref" min="0" max="50" step="0.5" value="${g.refund}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-gum-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-gum-fx" min="0" max="10" step="0.1" value="${g.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-gum-price", v => { state.gumroad.price = clampNum(v, 0, 50000, 0); });
        bindInput("inp-gum-sales", v => { state.gumroad.sales = Math.round(clampNum(v, 0, 1000000, 0)); });
        bindInput("inp-gum-chan", v => { state.gumroad.channel = v; }, "change");
        if (adv) {
          bindCheck("inp-gum-card", c => { state.gumroad.cardFee = c; });
          bindInput("inp-gum-ref", v => { state.gumroad.refund = clampNum(v, 0, 50, 0); });
          bindInput("inp-gum-fx", v => { state.gumroad.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "whop") {
        const w = state.whop;
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-whop-price">${escapeHtml(L.whopPrice)}</label>
              <input type="number" id="inp-whop-price" min="0" max="50000" step="1" value="${w.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-whop-sales">${escapeHtml(L.whopSales)}</label>
              <input type="number" id="inp-whop-sales" min="0" max="1000000" step="10" value="${w.sales}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-whop-plan">${escapeHtml(L.whopPlan)}</label>
              <select id="inp-whop-plan">
                <option value="zero" ${w.plan === "zero" ? "selected" : ""}>${escapeHtml(L.whopZero)}</option>
                <option value="market" ${w.plan === "market" ? "selected" : ""}>${escapeHtml(L.whopMarket)}</option>
              </select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-whop-intl" ${w.intl ? "checked" : ""}> ${escapeHtml(L.whopIntl)}</label>
              </div>
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-whop-tax" ${w.taxAddon ? "checked" : ""}> ${escapeHtml(L.whopTaxAddon)}</label>
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-whop-aff">${escapeHtml(L.whopAff)}</label>
                <input type="number" id="inp-whop-aff" min="0" max="80" step="1" value="${w.aff}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-whop-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-whop-fx" min="0" max="10" step="0.1" value="${w.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-whop-price", v => { state.whop.price = clampNum(v, 0, 50000, 0); });
        bindInput("inp-whop-sales", v => { state.whop.sales = Math.round(clampNum(v, 0, 1000000, 0)); });
        bindInput("inp-whop-plan", v => { state.whop.plan = v; }, "change");
        if (adv) {
          bindCheck("inp-whop-intl", c => { state.whop.intl = c; });
          bindCheck("inp-whop-tax", c => { state.whop.taxAddon = c; });
          bindInput("inp-whop-aff", v => { state.whop.aff = clampNum(v, 0, 80, 0); });
          bindInput("inp-whop-fx", v => { state.whop.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "patreon") {
        const p = state.patreon;
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-pat-price">${escapeHtml(L.patPrice)}</label>
              <input type="number" id="inp-pat-price" min="1" max="5000" step="1" value="${p.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-pat-mem">${escapeHtml(L.patMembers)}</label>
              <input type="number" id="inp-pat-mem" min="0" max="500000" step="10" value="${p.members}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-pat-plan">${escapeHtml(L.patPlan)}</label>
              <select id="inp-pat-plan">
                <option value="standard" ${p.plan === "standard" ? "selected" : ""}>${escapeHtml(L.patStd)}</option>
                <option value="legacyPro" ${p.plan === "legacyPro" ? "selected" : ""}>${escapeHtml(L.patLegPro)}</option>
                <option value="proMerch" ${p.plan === "proMerch" ? "selected" : ""}>${escapeHtml(L.patMerch)}</option>
                <option value="founders" ${p.plan === "founders" ? "selected" : ""}>${escapeHtml(L.patFounders)}</option>
              </select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field full">
                <label class="checkbox-row"><input type="checkbox" id="inp-pat-ios" ${p.ios ? "checked" : ""}> ${escapeHtml(L.patIos)}</label>
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-pat-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-pat-fx" min="0" max="10" step="0.1" value="${p.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-pat-price", v => { state.patreon.price = clampNum(v, 0, 5000, 10); });
        bindInput("inp-pat-mem", v => { state.patreon.members = Math.round(clampNum(v, 0, 500000, 0)); });
        bindInput("inp-pat-plan", v => { state.patreon.plan = v; }, "change");
        if (adv) {
          bindCheck("inp-pat-ios", c => { state.patreon.ios = c; });
          bindInput("inp-pat-fx", v => { state.patreon.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "tiktok") {
        const tk = state.tiktok;
        const N = nt();
        const regOpts = Object.entries(PLATFORM_CONFIG.tiktok.regions).map(([k, v]) =>
          `<option value="${k}" ${tk.region === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`
        ).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-tk-price">${escapeHtml(N.tkPrice)}</label>
              <input type="number" id="inp-tk-price" min="0" max="50000" step="0.5" value="${tk.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-tk-qty">${escapeHtml(N.tkQty)}</label>
              <input type="number" id="inp-tk-qty" min="1" max="1000000" step="10" value="${tk.qty}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-tk-region">${escapeHtml(N.tkReg)}</label>
              <select id="inp-tk-region">${regOpts}</select>
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-tk-cogs">${escapeHtml(N.tkCogs)}</label>
              <input type="number" id="inp-tk-cogs" min="0" max="50000" step="0.5" value="${tk.cogs}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-tk-aff">${escapeHtml(N.tkAff)}</label>
              <input type="number" id="inp-tk-aff" min="0" max="60" step="1" value="${tk.affiliatePct}">
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-tk-disc">${escapeHtml(N.tkDisc)}</label>
                <input type="number" id="inp-tk-disc" min="0" max="5000" step="0.5" value="${tk.sellerDiscount}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-tk-bship">${escapeHtml(N.tkBship)}</label>
                <input type="number" id="inp-tk-bship" min="0" max="500" step="0.5" value="${tk.buyerShip}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-tk-fulfill">${escapeHtml(N.tkFulfill)}</label>
                <input type="number" id="inp-tk-fulfill" min="0" max="500" step="0.5" value="${tk.fulfillCost}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-tk-ads">${escapeHtml(N.tkAds)}</label>
                <input type="number" id="inp-tk-ads" min="0" max="5000" step="0.5" value="${tk.adSpend}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-tk-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-tk-fx" min="0" max="10" step="0.1" value="${tk.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-tk-price", v => { state.tiktok.price = clampNum(v, 0, 50000, 35); });
        bindInput("inp-tk-qty", v => { state.tiktok.qty = Math.round(clampNum(v, 1, 1000000, 1)); });
        bindInput("inp-tk-region", v => { state.tiktok.region = v; }, "change");
        bindInput("inp-tk-cogs", v => { state.tiktok.cogs = clampNum(v, 0, 50000, 0); });
        bindInput("inp-tk-aff", v => { state.tiktok.affiliatePct = clampNum(v, 0, 60, 0); });
        if (adv) {
          bindInput("inp-tk-disc", v => { state.tiktok.sellerDiscount = clampNum(v, 0, 5000, 0); });
          bindInput("inp-tk-bship", v => { state.tiktok.buyerShip = clampNum(v, 0, 500, 0); });
          bindInput("inp-tk-fulfill", v => { state.tiktok.fulfillCost = clampNum(v, 0, 500, 0); });
          bindInput("inp-tk-ads", v => { state.tiktok.adSpend = clampNum(v, 0, 5000, 0); });
          bindInput("inp-tk-fx", v => { state.tiktok.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "upwork") {
        const u = state.upwork;
        const N = nt();
        const wdOpts = Object.entries(PLATFORM_CONFIG.upwork.withdrawals).map(([k, v]) =>
          `<option value="${k}" ${u.withdrawal === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`
        ).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-up-amt">${escapeHtml(N.upAmt)}</label>
              <input type="number" id="inp-up-amt" min="0" max="500000" step="50" value="${u.amount}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-up-fee">${escapeHtml(N.upFee)}</label>
              <input type="number" id="inp-up-fee" min="0" max="15" step="0.5" value="${u.feePct}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-up-wd">${escapeHtml(N.upWd)}</label>
              <select id="inp-up-wd">${wdOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-up-conn">${escapeHtml(N.upConn)}</label>
                <input type="number" id="inp-up-conn" min="0" max="500" step="1" value="${u.connects}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-up-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-up-fx" min="0" max="10" step="0.1" value="${u.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-up-amt", v => { state.upwork.amount = clampNum(v, 0, 500000, 1000); });
        bindInput("inp-up-fee", v => { state.upwork.feePct = clampNum(v, 0, 15, 10); });
        bindInput("inp-up-wd", v => { state.upwork.withdrawal = v; }, "change");
        if (adv) {
          bindInput("inp-up-conn", v => { state.upwork.connects = Math.round(clampNum(v, 0, 500, 0)); });
          bindInput("inp-up-fx", v => { state.upwork.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "fiverr") {
        const f = state.fiverr;
        const N = nt();
        const wdOpts = Object.entries(PLATFORM_CONFIG.fiverr.withdrawals).map(([k, v]) =>
          `<option value="${k}" ${f.withdrawal === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`
        ).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-fiv-price">${escapeHtml(N.fivPrice)}</label>
              <input type="number" id="inp-fiv-price" min="5" max="20000" step="5" value="${f.price}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-fiv-qty">${escapeHtml(N.fivQty)}</label>
              <input type="number" id="inp-fiv-qty" min="1" max="10000" step="1" value="${f.qty}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-fiv-ext">${escapeHtml(N.fivExt)}</label>
              <input type="number" id="inp-fiv-ext" min="0" max="10000" step="5" value="${f.extras}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-fiv-wd">${escapeHtml(N.fivWd)}</label>
              <select id="inp-fiv-wd">${wdOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-fiv-ads">${escapeHtml(N.fivAds)}</label>
                <input type="number" id="inp-fiv-ads" min="0" max="50000" step="5" value="${f.ads}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-fiv-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-fiv-fx" min="0" max="10" step="0.1" value="${f.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-fiv-price", v => { state.fiverr.price = clampNum(v, 0, 20000, 100); });
        bindInput("inp-fiv-qty", v => { state.fiverr.qty = Math.round(clampNum(v, 1, 10000, 1)); });
        bindInput("inp-fiv-ext", v => { state.fiverr.extras = clampNum(v, 0, 10000, 0); });
        bindInput("inp-fiv-wd", v => { state.fiverr.withdrawal = v; }, "change");
        if (adv) {
          bindInput("inp-fiv-ads", v => { state.fiverr.ads = clampNum(v, 0, 50000, 0); });
          bindInput("inp-fiv-fx", v => { state.fiverr.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "youtube") {
        const y = state.youtube;
        const N = nt();
        const treatyOpts = PLATFORM_CONFIG.steam.treaties.map(tr =>
          `<option value="${tr.id}" ${y.treaty === tr.id ? "selected" : ""}>${escapeHtml(tr.label[state.lang] || tr.label.en)}</option>`
        ).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field full">
              <label class="field-label" for="inp-yt-fmt">${escapeHtml(N.ytFmt)}</label>
              <select id="inp-yt-fmt">
                <option value="long" ${y.format === "long" ? "selected" : ""}>${escapeHtml(N.ytLong)}</option>
                <option value="shorts" ${y.format === "shorts" ? "selected" : ""}>${escapeHtml(N.ytShorts)}</option>
              </select>
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-yt-views">${escapeHtml(N.ytViews)}</label>
              <input type="number" id="inp-yt-views" min="0" max="500000000" step="10000" value="${y.views}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-yt-rpm">${escapeHtml(N.ytRpm)}</label>
              <input type="number" id="inp-yt-rpm" min="0.01" max="100" step="0.1" value="${y.rpm}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-yt-treaty">${escapeHtml(N.ytTreaty)}</label>
              <select id="inp-yt-treaty">${treatyOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-yt-us">${escapeHtml(N.ytUs)}</label>
                <input type="number" id="inp-yt-us" min="0" max="100" step="5" value="${y.usShare}">
              </div>
              <div class="form-field">
                <label class="field-label" for="inp-yt-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-yt-fx" min="0" max="10" step="0.1" value="${y.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-yt-fmt", v => {
          state.youtube.format = v;
          if (v === "shorts" && state.youtube.rpm >= 1) state.youtube.rpm = 0.06;
          if (v === "long" && state.youtube.rpm < 0.5) state.youtube.rpm = 4.0;
          renderInputs();
        }, "change");
        bindInput("inp-yt-views", v => { state.youtube.views = Math.round(clampNum(v, 0, 500000000, 0)); });
        bindInput("inp-yt-rpm", v => { state.youtube.rpm = clampNum(v, 0, 100, 4.0); });
        bindInput("inp-yt-treaty", v => { state.youtube.treaty = v; }, "change");
        if (adv) {
          bindInput("inp-yt-us", v => { state.youtube.usShare = clampNum(v, 0, 100, 35); });
          bindInput("inp-yt-fx", v => { state.youtube.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "stripePaypal") {
        const sp = state.stripePaypal;
        const N = nt();
        const presetOpts = Object.entries(PLATFORM_CONFIG.stripePaypal.presets).map(([k, v]) =>
          `<option value="${k}" ${sp.preset === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`
        ).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="inp-sp-amt">${escapeHtml(N.spAmt)}</label>
              <input type="number" id="inp-sp-amt" min="0" max="500000" step="5" value="${sp.amount}">
            </div>
            <div class="form-field">
              <label class="field-label" for="inp-sp-qty">${escapeHtml(N.spQty)}</label>
              <input type="number" id="inp-sp-qty" min="1" max="1000000" step="1" value="${sp.qty}">
            </div>
            <div class="form-field full">
              <label class="field-label" for="inp-sp-preset">${escapeHtml(N.spPreset)}</label>
              <select id="inp-sp-preset">${presetOpts}</select>
            </div>
          </div>
          ${adv ? `
          <div class="advanced-panel">
            <div class="form-grid">
              <div class="form-field">
                <label class="field-label" for="inp-sp-fx">${escapeHtml(L.fxSpread)}</label>
                <input type="number" id="inp-sp-fx" min="0" max="10" step="0.1" value="${sp.fx}">
              </div>
            </div>
          </div>` : ""}
        `;
        bindInput("inp-sp-amt", v => { state.stripePaypal.amount = clampNum(v, 0, 500000, 100); });
        bindInput("inp-sp-qty", v => { state.stripePaypal.qty = Math.round(clampNum(v, 1, 1000000, 1)); });
        bindInput("inp-sp-preset", v => { state.stripePaypal.preset = v; }, "change");
        if (adv) {
          bindInput("inp-sp-fx", v => { state.stripePaypal.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "amazon") {
        const a = state.amazon;
        const P = pt();
        const cfg = window.NT_PRO_CONFIG.amazon;
        const catOpts = Object.entries(cfg.categories).map(([k, v]) => `<option value="${k}" ${a.cat === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        const fbaOpts = Object.entries(cfg.fbaTiers).map(([k, v]) => `<option value="${k}" ${a.fbaTier === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-amz-price">${escapeHtml(P.amzPrice)}</label><input type="number" id="inp-amz-price" min="0" max="50000" step="0.5" value="${a.price}"></div>
            <div class="form-field"><label class="field-label" for="inp-amz-qty">${escapeHtml(P.amzQty)}</label><input type="number" id="inp-amz-qty" min="1" max="1000000" step="10" value="${a.qty}"></div>
            <div class="form-field full"><label class="field-label" for="inp-amz-cat">${escapeHtml(P.amzCat)}</label><select id="inp-amz-cat">${catOpts}</select></div>
            <div class="form-field full"><label class="field-label" for="inp-amz-fba">${escapeHtml(P.amzFba)}</label><select id="inp-amz-fba">${fbaOpts}</select></div>
            <div class="form-field"><label class="field-label" for="inp-amz-cogs">${escapeHtml(P.amzCogs)}</label><input type="number" id="inp-amz-cogs" min="0" max="50000" step="0.5" value="${a.cogs}"></div>
            <div class="form-field"><label class="field-label" for="inp-amz-ads">${escapeHtml(P.amzAds)}</label><input type="number" id="inp-amz-ads" min="0" max="5000" step="0.5" value="${a.ads}"></div>
          </div>
          ${adv ? `<div class="advanced-panel"><div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-amz-stor">${escapeHtml(P.amzStorage)}</label><input type="number" id="inp-amz-stor" min="0" max="500" step="0.1" value="${a.storage}"></div>
            <div class="form-field"><label class="field-label" for="inp-amz-fx">${escapeHtml(L.fxSpread)}</label><input type="number" id="inp-amz-fx" min="0" max="10" step="0.1" value="${a.fx}"></div>
          </div></div>` : ""}
        `;
        bindInput("inp-amz-price", v => { state.amazon.price = clampNum(v, 0, 50000, 29.99); });
        bindInput("inp-amz-qty", v => { state.amazon.qty = Math.round(clampNum(v, 1, 1000000, 1)); });
        bindInput("inp-amz-cat", v => { state.amazon.cat = v; }, "change");
        bindInput("inp-amz-fba", v => { state.amazon.fbaTier = v; }, "change");
        bindInput("inp-amz-cogs", v => { state.amazon.cogs = clampNum(v, 0, 50000, 0); });
        bindInput("inp-amz-ads", v => { state.amazon.ads = clampNum(v, 0, 5000, 0); });
        if (adv) {
          bindInput("inp-amz-stor", v => { state.amazon.storage = clampNum(v, 0, 500, 0); });
          bindInput("inp-amz-fx", v => { state.amazon.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "ebay") {
        const e = state.ebay;
        const P = pt();
        const cfg = window.NT_PRO_CONFIG.ebay;
        const catOpts = Object.entries(cfg.categories).map(([k, v]) => `<option value="${k}" ${e.cat === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-eb-price">${escapeHtml(P.ebPrice)}</label><input type="number" id="inp-eb-price" min="0" max="100000" step="1" value="${e.price}"></div>
            <div class="form-field"><label class="field-label" for="inp-eb-shipb">${escapeHtml(P.ebShipBuyer)}</label><input type="number" id="inp-eb-shipb" min="0" max="5000" step="0.5" value="${e.shipBuyer}"></div>
            <div class="form-field full"><label class="field-label" for="inp-eb-cat">${escapeHtml(P.ebCat)}</label><select id="inp-eb-cat">${catOpts}</select></div>
            <div class="form-field"><label class="field-label" for="inp-eb-cogs">${escapeHtml(P.ebCogs)}</label><input type="number" id="inp-eb-cogs" min="0" max="100000" step="1" value="${e.cogs}"></div>
            <div class="form-field"><label class="field-label" for="inp-eb-shipc">${escapeHtml(P.ebShipCost)}</label><input type="number" id="inp-eb-shipc" min="0" max="5000" step="0.5" value="${e.shipCost}"></div>
          </div>
          ${adv ? `<div class="advanced-panel"><div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-eb-promo">${escapeHtml(P.ebPromo)}</label><input type="number" id="inp-eb-promo" min="0" max="50" step="0.5" value="${e.promoPct}"></div>
            <div class="form-field"><label class="field-label" for="inp-eb-tax">${escapeHtml(P.ebTax)}</label><input type="number" id="inp-eb-tax" min="0" max="25" step="0.5" value="${e.buyerTax}"></div>
            <div class="form-field"><label class="field-label" for="inp-eb-fx">${escapeHtml(L.fxSpread)}</label><input type="number" id="inp-eb-fx" min="0" max="10" step="0.1" value="${e.fx}"></div>
          </div></div>` : ""}
        `;
        bindInput("inp-eb-price", v => { state.ebay.price = clampNum(v, 0, 100000, 60); });
        bindInput("inp-eb-shipb", v => { state.ebay.shipBuyer = clampNum(v, 0, 5000, 0); });
        bindInput("inp-eb-cat", v => { state.ebay.cat = v; }, "change");
        bindInput("inp-eb-cogs", v => { state.ebay.cogs = clampNum(v, 0, 100000, 0); });
        bindInput("inp-eb-shipc", v => { state.ebay.shipCost = clampNum(v, 0, 5000, 0); });
        if (adv) {
          bindInput("inp-eb-promo", v => { state.ebay.promoPct = clampNum(v, 0, 50, 0); });
          bindInput("inp-eb-tax", v => { state.ebay.buyerTax = clampNum(v, 0, 25, 0); });
          bindInput("inp-eb-fx", v => { state.ebay.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "shopify") {
        const sh = state.shopify;
        const P = pt();
        const plans = window.NT_PRO_CONFIG.shopify.plans;
        const plOpts = Object.entries(plans).map(([k, v]) => `<option value="${k}" ${sh.plan === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-sh-aov">${escapeHtml(P.shAov)}</label><input type="number" id="inp-sh-aov" min="0" max="50000" step="1" value="${sh.aov}"></div>
            <div class="form-field"><label class="field-label" for="inp-sh-ord">${escapeHtml(P.shOrders)}</label><input type="number" id="inp-sh-ord" min="1" max="1000000" step="10" value="${sh.orders}"></div>
            <div class="form-field full"><label class="field-label" for="inp-sh-plan">${escapeHtml(P.shPlan)}</label><select id="inp-sh-plan">${plOpts}</select></div>
            <div class="form-field full"><label class="field-label" for="inp-sh-gw">${escapeHtml(P.shGateway)}</label>
              <select id="inp-sh-gw">
                <option value="sp" ${sh.gateway === "sp" ? "selected" : ""}>${escapeHtml(P.shGwSp)}</option>
                <option value="3rd" ${sh.gateway === "3rd" ? "selected" : ""}>${escapeHtml(P.shGw3rd)}</option>
              </select>
            </div>
          </div>
          ${adv ? `<div class="advanced-panel"><div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-sh-cogs">${escapeHtml(P.shCogs)}</label><input type="number" id="inp-sh-cogs" min="0" max="50000" step="1" value="${sh.cogs}"></div>
            <div class="form-field"><label class="field-label" for="inp-sh-apps">${escapeHtml(P.shApps)}</label><input type="number" id="inp-sh-apps" min="0" max="500000" step="10" value="${sh.apps}"></div>
            <div class="form-field"><label class="field-label" for="inp-sh-fx">${escapeHtml(L.fxSpread)}</label><input type="number" id="inp-sh-fx" min="0" max="10" step="0.1" value="${sh.fx}"></div>
          </div></div>` : ""}
        `;
        bindInput("inp-sh-aov", v => { state.shopify.aov = clampNum(v, 0, 50000, 65); });
        bindInput("inp-sh-ord", v => { state.shopify.orders = Math.round(clampNum(v, 1, 1000000, 1)); });
        bindInput("inp-sh-plan", v => { state.shopify.plan = v; }, "change");
        bindInput("inp-sh-gw", v => { state.shopify.gateway = v; }, "change");
        if (adv) {
          bindInput("inp-sh-cogs", v => { state.shopify.cogs = clampNum(v, 0, 50000, 0); });
          bindInput("inp-sh-apps", v => { state.shopify.apps = clampNum(v, 0, 500000, 0); });
          bindInput("inp-sh-fx", v => { state.shopify.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "twitch") {
        const tw = state.twitch;
        const P = pt();
        const cfg = window.NT_PRO_CONFIG.twitch;
        const spOpts = Object.entries(cfg.splits).map(([k, v]) => `<option value="${k}" ${tw.split === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        const treatyOpts = PLATFORM_CONFIG.steam.treaties.map(tr => `<option value="${tr.id}" ${tw.treaty === tr.id ? "selected" : ""}>${escapeHtml(tr.label[state.lang] || tr.label.en)}</option>`).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-tw-subs">${escapeHtml(P.twSubs)}</label><input type="number" id="inp-tw-subs" min="0" max="500000" step="10" value="${tw.subs}"></div>
            <div class="form-field"><label class="field-label" for="inp-tw-price">${escapeHtml(P.twSubPrice)}</label><input type="number" id="inp-tw-price" min="1" max="50" step="0.5" value="${tw.subPrice}"></div>
            <div class="form-field full"><label class="field-label" for="inp-tw-split">${escapeHtml(P.twSplit)}</label><select id="inp-tw-split">${spOpts}</select></div>
            <div class="form-field"><label class="field-label" for="inp-tw-bits">${escapeHtml(P.twBits)}</label><input type="number" id="inp-tw-bits" min="0" max="10000000" step="1000" value="${tw.bits}"></div>
            <div class="form-field"><label class="field-label" for="inp-tw-ads">${escapeHtml(P.twAds)}</label><input type="number" id="inp-tw-ads" min="0" max="500000" step="10" value="${tw.ads}"></div>
          </div>
          ${adv ? `<div class="advanced-panel"><div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-tw-pre">${escapeHtml(P.twPreTax)}</label><input type="number" id="inp-tw-pre" min="0" max="30" step="1" value="${tw.preTax}"></div>
            <div class="form-field"><label class="field-label" for="inp-tw-us">${escapeHtml(P.twUsShare)}</label><input type="number" id="inp-tw-us" min="0" max="100" step="5" value="${tw.usShare}"></div>
            <div class="form-field full"><label class="field-label" for="inp-tw-treaty">${escapeHtml(P.twTreaty)}</label><select id="inp-tw-treaty">${treatyOpts}</select></div>
            <div class="form-field"><label class="field-label" for="inp-tw-fx">${escapeHtml(L.fxSpread)}</label><input type="number" id="inp-tw-fx" min="0" max="10" step="0.1" value="${tw.fx}"></div>
          </div></div>` : ""}
        `;
        bindInput("inp-tw-subs", v => { state.twitch.subs = Math.round(clampNum(v, 0, 500000, 0)); });
        bindInput("inp-tw-price", v => { state.twitch.subPrice = clampNum(v, 1, 50, 5.99); });
        bindInput("inp-tw-split", v => { state.twitch.split = v; }, "change");
        bindInput("inp-tw-bits", v => { state.twitch.bits = Math.round(clampNum(v, 0, 10000000, 0)); });
        bindInput("inp-tw-ads", v => { state.twitch.ads = clampNum(v, 0, 500000, 0); });
        if (adv) {
          bindInput("inp-tw-pre", v => { state.twitch.preTax = clampNum(v, 0, 30, 8); });
          bindInput("inp-tw-us", v => { state.twitch.usShare = clampNum(v, 0, 100, 45); });
          bindInput("inp-tw-treaty", v => { state.twitch.treaty = v; }, "change");
          bindInput("inp-tw-fx", v => { state.twitch.fx = clampNum(v, 0, 10, 0); });
        }
      } else if (state.platform === "appstore") {
        const a = state.appstore;
        const P = pt();
        const cfg = window.NT_PRO_CONFIG.appstore;
        const tOpts = Object.entries(cfg.tiers).map(([k, v]) => `<option value="${k}" ${a.tier === k ? "selected" : ""}>${escapeHtml(pickLbl(v.label))}</option>`).join("");
        const treatyOpts = PLATFORM_CONFIG.steam.treaties.map(tr => `<option value="${tr.id}" ${a.treaty === tr.id ? "selected" : ""}>${escapeHtml(tr.label[state.lang] || tr.label.en)}</option>`).join("");
        box.innerHTML = `
          <div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-as-price">${escapeHtml(P.asPrice)}</label><input type="number" id="inp-as-price" min="0" max="5000" step="0.5" value="${a.price}"></div>
            <div class="form-field"><label class="field-label" for="inp-as-units">${escapeHtml(P.asUnits)}</label><input type="number" id="inp-as-units" min="0" max="50000000" step="50" value="${a.units}"></div>
            <div class="form-field full"><label class="field-label" for="inp-as-tier">${escapeHtml(P.asTier)}</label><select id="inp-as-tier">${tOpts}</select></div>
          </div>
          ${adv ? `<div class="advanced-panel"><div class="form-grid">
            <div class="form-field"><label class="field-label" for="inp-as-vat">${escapeHtml(P.asVat)}</label><input type="number" id="inp-as-vat" min="0" max="30" step="1" value="${a.vat}"></div>
            <div class="form-field"><label class="field-label" for="inp-as-ref">${escapeHtml(P.asRefund)}</label><input type="number" id="inp-as-ref" min="0" max="30" step="0.5" value="${a.refund}"></div>
            <div class="form-field"><label class="field-label" for="inp-as-us">${escapeHtml(P.asUsShare)}</label><input type="number" id="inp-as-us" min="0" max="100" step="5" value="${a.usShare}"></div>
            <div class="form-field"><label class="field-label" for="inp-as-fx">${escapeHtml(L.fxSpread)}</label><input type="number" id="inp-as-fx" min="0" max="10" step="0.1" value="${a.fx}"></div>
            <div class="form-field full"><label class="field-label" for="inp-as-treaty">${escapeHtml(P.asTreaty)}</label><select id="inp-as-treaty">${treatyOpts}</select></div>
          </div></div>` : ""}
        `;
        bindInput("inp-as-price", v => { state.appstore.price = clampNum(v, 0, 5000, 9.99); });
        bindInput("inp-as-units", v => { state.appstore.units = Math.round(clampNum(v, 0, 50000000, 0)); });
        bindInput("inp-as-tier", v => { state.appstore.tier = v; }, "change");
        if (adv) {
          bindInput("inp-as-vat", v => { state.appstore.vat = clampNum(v, 0, 30, 12); });
          bindInput("inp-as-ref", v => { state.appstore.refund = clampNum(v, 0, 30, 2); });
          bindInput("inp-as-us", v => { state.appstore.usShare = clampNum(v, 0, 100, 40); });
          bindInput("inp-as-treaty", v => { state.appstore.treaty = v; }, "change");
          bindInput("inp-as-fx", v => { state.appstore.fx = clampNum(v, 0, 10, 0); });
        }
      }
    }

    function bindInput(id, setter, evt = "input") {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(evt, () => {
        setter(el.value);
        renderResults();
      });
    }

    function bindCheck(id, setter) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        setter(Boolean(el.checked));
        renderResults();
      });
    }

    function computeCurrent() {
      if (state.platform === "steam") return calcSteam();
      if (state.platform === "etsy") return calcEtsy();
      if (state.platform === "roblox") return calcRoblox();
      if (state.platform === "gumroad") return calcGumroad();
      if (state.platform === "whop") return calcWhop();
      if (state.platform === "tiktok") return calcTikTok();
      if (state.platform === "upwork") return calcUpwork();
      if (state.platform === "fiverr") return calcFiverr();
      if (state.platform === "youtube") return calcYouTube();
      if (state.platform === "stripePaypal") return calcStripePaypal();
      if (state.platform === "amazon") return calcAmazon();
      if (state.platform === "ebay") return calcEbay();
      if (state.platform === "shopify") return calcShopify();
      if (state.platform === "twitch") return calcTwitch();
      if (state.platform === "appstore") return calcAppStore();
      return calcPatreon();
    }

    function renderResults() {
      const L = t();
      const res = computeCurrent();
      const gross = Math.max(0, res.gross);
      const keepRatio = gross > 0 ? res.net / gross : 0;
      const totalDeduct = Math.max(0, gross - res.net);

      document.getElementById("kpi-net-val").textContent = fmtUsd(res.net);
      const keepStr = fmtPct(keepRatio);
      const dedStr = fmtPct(gross > 0 ? totalDeduct / gross : 0);
      const summaryByLang = {
        en: `You keep <strong>${keepStr}</strong> of ${fmtUsd(gross)} after ${fmtUsd(totalDeduct)} (${dedStr}) in fees &amp; costs${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}.`,
        zh: `在 ${fmtUsd(gross)} 总额中扣除 ${fmtUsd(totalDeduct)}（${dedStr}）后，您实际净留 <strong>${keepStr}</strong>${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}。`,
        ja: `総額 ${fmtUsd(gross)} から ${fmtUsd(totalDeduct)}（${dedStr}）を差し引き、実質手取りは <strong>${keepStr}</strong> です${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}。`,
        de: `Nach ${fmtUsd(totalDeduct)} (${dedStr}) Abzügen behalten Sie <strong>${keepStr}</strong> von ${fmtUsd(gross)}${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}.`,
        es: `Tras descontar ${fmtUsd(totalDeduct)} (${dedStr}), conservas <strong>${keepStr}</strong> de ${fmtUsd(gross)}${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}.`,
        fr: `Après ${fmtUsd(totalDeduct)} (${dedStr}) de frais et coûts, vous conservez <strong>${keepStr}</strong> sur ${fmtUsd(gross)}${res.perUnitText ? " · " + escapeHtml(res.perUnitText) : ""}.`,
      };
      document.getElementById("kpi-net-sub").innerHTML = gross > 0
        ? (summaryByLang[state.lang] || summaryByLang.en)
        : escapeHtml(res.perUnitText || "");
      document.getElementById("kpi-keep-val").textContent = fmtPct(keepRatio);
      document.getElementById("kpi-keep-sub").textContent = L.ofGross;
      document.getElementById("kpi-deduct-val").textContent = fmtUsd(totalDeduct);
      document.getElementById("kpi-deduct-sub").textContent = fmtPct(gross > 0 ? totalDeduct / gross : 0);

      // Mobile sticky bar
      document.getElementById("mob-net").textContent = fmtUsd(res.net);
      document.getElementById("mob-sub").textContent = `${L.kpiKeep}: ${fmtPct(keepRatio)} · ${L.kpiDeduct}: ${fmtUsd(totalDeduct)}`;

      // 4-color proportion bar
      const posNet = Math.max(0, res.net);
      const posCost = Math.max(0, res.costs);
      const posFee = Math.max(0, res.fees);
      const posTax = Math.max(0, res.taxes);
      const totalBar = posNet + posCost + posFee + posTax || 1;
      const wNet = (posNet / totalBar) * 100;
      const wCost = (posCost / totalBar) * 100;
      const wFee = (posFee / totalBar) * 100;
      const wTax = (posTax / totalBar) * 100;

      document.getElementById("seg-net").style.width = wNet.toFixed(2) + "%";
      document.getElementById("seg-cost").style.width = wCost.toFixed(2) + "%";
      document.getElementById("seg-fee").style.width = wFee.toFixed(2) + "%";
      document.getElementById("seg-tax").style.width = wTax.toFixed(2) + "%";

      const legItems = [
        { cls: "seg-net", label: L.legNet, val: fmtUsd(res.net) },
        ...(posCost > 0 ? [{ cls: "seg-cost", label: L.legCost, val: fmtUsd(posCost) }] : []),
        { cls: "seg-fee", label: L.legFee, val: fmtUsd(posFee) },
        { cls: "seg-tax", label: L.legTax, val: fmtUsd(posTax) },
      ];
      document.getElementById("prop-legend").innerHTML = legItems.map(it =>
        `<span class="legend-item"><span class="legend-dot ${it.cls}"></span>${escapeHtml(it.label)}: <strong class="num">${escapeHtml(it.val)}</strong></span>`
      ).join("");

      // Waterfall rows
      document.getElementById("waterfall-body").innerHTML = res.rows.map(r => {
        const amtCls = r.cls === "wf-final" ? "wf-pos" : (r.cls === "wf-fee" ? "wf-fee" : (r.amt < 0 ? "wf-neg" : ""));
        return `
          <tr class="${r.cls === "wf-sub" || r.cls === "wf-final" ? r.cls : ""}">
            <td>${escapeHtml(r.label)}${r.note ? `<span class="wf-note">${escapeHtml(r.note)}</span>` : ""}</td>
            <td class="wf-amt num ${amtCls}">${escapeHtml(fmtUsd(r.amt))}</td>
            <td class="wf-pct num">${escapeHtml(fmtPct(r.pct))}</td>
          </tr>
        `;
      }).join("");

      // Callouts + Optional Steam 3-Tier Range Strip + Result Footer (Verified Date & Quick Copy)
      let extraHtml = "";
      if (state.platform === "steam" && state.steam.loadedGame && !state.steam.loadedGame.isFree && !state.steam.loadedGame.comingSoon && state.steam.loadedGame.steamReviews > 0) {
        const ratio = state.steam.units > 0 ? (res.net / state.steam.units) : 0;
        const revs = state.steam.loadedGame.steamReviews;
        const lowNet = revs * 20 * ratio;
        const midNet = revs * 32 * ratio;
        const highNet = revs * 50 * ratio;
        const rI18n = {
          en: ["Boxleiter Net Payout Range (20x / 32x / 50x)", "Conservative (20x)", "Estimate (32x)", "Optimistic (50x)"],
          zh: ["Boxleiter 净到手区间估算（20x / 32x / 50x）", "保守估算 (20x)", "中性估算 (32x)", "乐观估算 (50x)"],
          ja: ["Boxleiter 手取り推定レンジ（20x / 32x / 50x）", "保守的 (20x)", "標準推定 (32x)", "楽観的 (50x)"],
          de: ["Boxleiter Netto-Spanne (20x / 32x / 50x)", "Konservativ (20x)", "Schätzung (32x)", "Optimistisch (50x)"],
          es: ["Rango Neto Boxleiter (20x / 32x / 50x)", "Conservador (20x)", "Estimación (32x)", "Optimista (50x)"],
          fr: ["Fourchette Nette Boxleiter (20x / 32x / 50x)", "Prudent (20x)", "Estimation (32x)", "Optimiste (50x)"],
        };
        const rL = rI18n[state.lang] || rI18n.en;
        extraHtml += `
          <div class="range-strip">
            <div class="range-strip-title">${escapeHtml(rL[0])}</div>
            <div class="range-grid">
              <div class="range-cell"><div class="range-cell-lbl">${escapeHtml(rL[1])}</div><div class="range-cell-val num">${escapeHtml(fmtUsd(lowNet))}</div></div>
              <div class="range-cell mid"><div class="range-cell-lbl">${escapeHtml(rL[2])}</div><div class="range-cell-val num">${escapeHtml(fmtUsd(midNet))}</div></div>
              <div class="range-cell"><div class="range-cell-lbl">${escapeHtml(rL[3])}</div><div class="range-cell-val num">${escapeHtml(fmtUsd(highNet))}</div></div>
            </div>
          </div>`;
      }
      extraHtml += `
        <div class="result-meta-bar">
          <span>${escapeHtml(L.verifiedLabel)}</span>
          <button type="button" class="btn btn-outline btn-sm" id="res-copy-share-btn">${escapeHtml(L.shareBtn)}</button>
        </div>`;
      document.getElementById("result-callouts").innerHTML = (res.callouts || []).map(c =>
        `<div class="alert alert-${c.type}">${escapeHtml(c.text)}</div>`
      ).join("") + extraHtml;
      const resShareBtn = document.getElementById("res-copy-share-btn");
      if (resShareBtn) resShareBtn.addEventListener("click", copyShareLink);

      renderMonetizationSlots();
    }

    function renderMonetizationSlots() {
      const partnerEl = document.getElementById("partner-slot");
      if (partnerEl) {
        const match = MONETIZATION_CONFIG.affiliatesEnabled
          ? MONETIZATION_CONFIG.affiliates.find(
              item => item.url && /^https:\/\//i.test(item.url) && item.platforms.includes(state.platform)
            )
          : null;
        if (match) {
          const lang = state.lang;
          const pick = (obj) => (obj && (obj[lang] || obj.en)) || "";
          partnerEl.innerHTML = `
            <div class="partner-head">
              <span class="partner-badge">${escapeHtml(match.badge || "Partner")}</span>
            </div>
            <div class="partner-title">${escapeHtml(pick(match.title))}</div>
            <p class="partner-desc">${escapeHtml(pick(match.desc))}</p>
            <a href="${escapeHtml(match.url)}" class="btn btn-outline btn-sm" target="_blank" rel="sponsored nofollow noopener noreferrer">${escapeHtml(pick(match.cta))}</a>
            <p class="partner-disclosure">${escapeHtml(pick(match.disclosure))}</p>
          `;
          partnerEl.classList.add("active");
        } else {
          partnerEl.classList.remove("active");
          partnerEl.innerHTML = "";
        }
      }

      const adMidEl = document.getElementById("ad-slot-mid");
      if (adMidEl) {
        const client = (MONETIZATION_CONFIG.adsenseClient || "").trim();
        const slotId = (MONETIZATION_CONFIG.adSlots && MONETIZATION_CONFIG.adSlots.mid || "").trim();
        if (MONETIZATION_CONFIG.adsEnabled && /^ca-pub-\d+$/.test(client) && /^\d+$/.test(slotId)) {
          if (!adMidEl.classList.contains("active")) {
            adMidEl.innerHTML = `
              <div class="ad-slot-label">${escapeHtml(({ en: "Advertisement", zh: "广告", ja: "広告", de: "Anzeige", es: "Publicidad", fr: "Publicité" })[state.lang] || "Advertisement")}</div>
              <ins class="adsbygoogle" style="display:block" data-ad-client="${escapeHtml(client)}" data-ad-slot="${escapeHtml(slotId)}" data-ad-format="auto" data-full-width-responsive="true"></ins>
            `;
            adMidEl.classList.add("active");
            if (!adsenseScriptInjected) {
              adsenseScriptInjected = true;
              const s = document.createElement("script");
              s.async = true;
              s.crossOrigin = "anonymous";
              s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
              document.head.appendChild(s);
            }
            try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
          }
        } else {
          adMidEl.classList.remove("active");
          adMidEl.innerHTML = "";
        }
      }
    }

    function renderStaticContent() {
      const L = t();
      document.documentElement.lang = state.lang;
      document.getElementById("lang-select").value = state.lang;
      const bodyDs = (document.body && document.body.dataset) || {};
      const isDefaultPlat = !bodyDs.defaultPlatform || state.platform === bodyDs.defaultPlatform;
      document.getElementById("hero-title").textContent = (state.lang === "en" && bodyDs.pageTitle && isDefaultPlat) ? bodyDs.pageTitle : L.heroTitle;
      document.getElementById("hero-subtitle").textContent = (state.lang === "en" && bodyDs.pageSubtitle && isDefaultPlat) ? bodyDs.pageSubtitle : L.heroSubtitle;
      document.getElementById("verified-label").textContent = L.verifiedLabel;
      document.getElementById("share-btn").textContent = L.shareBtn;
      document.getElementById("mob-share-btn").textContent = L.shareBtn;
      document.getElementById("mob-jump-btn").textContent = L.mobDetails;
      document.getElementById("report-rate-btn").textContent = L.reportRate;
      document.getElementById("mode-simple-btn").textContent = L.simpleMode;
      document.getElementById("mode-advanced-btn").textContent = L.advancedMode;
      document.getElementById("mode-simple-btn").classList.toggle("active", state.mode === "simple");
      document.getElementById("mode-advanced-btn").classList.toggle("active", state.mode === "advanced");
      document.getElementById("toggle-adv-link").textContent = state.mode === "simple" ? L.expandAdv : L.collapseAdv;

      const curPlat = PLATFORMS.find(p => p.id === state.platform) || PLATFORMS[0];
      document.getElementById("input-card-title").textContent = curPlat.label;
      document.getElementById("result-card-title").textContent = L.resultTitle;
      document.getElementById("reset-btn").textContent = L.resetBtn;
      document.getElementById("kpi-net-label").textContent = L.kpiNet;
      document.getElementById("kpi-keep-label").textContent = L.kpiKeep;
      document.getElementById("kpi-deduct-label").textContent = L.kpiDeduct;

      // Steam importer labels & demo pills
      document.getElementById("steam-import-heading").textContent = L.steamImportHeading;
      document.getElementById("steam-import-badge").textContent = L.steamImportBadge;
      document.getElementById("steam-fetch-btn").textContent = L.steamFetchBtn;

      const demoIds = [
        { id: "2379780", name: "Balatro" },
        { id: "2358720", name: "Black Myth: Wukong" },
        { id: "367520", name: "Hollow Knight" },
        { id: "413150", name: "Stardew Valley" },
        { id: "730", name: "CS2 (F2P)" },
      ];
      const pillsEl = document.getElementById("steam-demo-pills");
      pillsEl.innerHTML = `<span class="demo-label">${escapeHtml(L.demoLabel)}</span>` + demoIds.map(d =>
        `<button type="button" class="demo-pill" data-appid="${d.id}">${escapeHtml(d.name)}</button>`
      ).join("");
      pillsEl.querySelectorAll(".demo-pill").forEach(b => {
        b.addEventListener("click", () => {
          const aid = b.getAttribute("data-appid");
          document.getElementById("steam-url-input").value = `https://store.steampowered.com/app/${aid}/`;
          fetchSteamGame(aid, true);
        });
      });

      // Brand badge
      const brandBadges = {
        en: "2027 Rates",
        zh: "2027 费率",
        ja: "2027年料率",
        de: "2027 Tarife",
        es: "Tarifas 2027",
        fr: "Tarifs 2027",
      };
      const badgeEl = document.getElementById("brand-badge");
      if (badgeEl) badgeEl.textContent = brandBadges[state.lang] || brandBadges.en;

      // Dynamic Fee Reference Table (Localized across all 6 languages)
      document.getElementById("ref-title").textContent = L.refTitle;
      document.getElementById("ref-subtitle").textContent = L.refSubtitle;
      document.getElementById("th-plat").textContent = L.thPlat;
      document.getElementById("th-base").textContent = L.thBase;
      document.getElementById("th-pay").textContent = L.thPay;
      document.getElementById("th-extra").textContent = L.thExtra;

      const refRowsByLang = {
        en: [
          ["Steam", "30% (<$10M) / 25% / 20%", "Included in Valve cut", "Regional pricing, pre-split VAT, refunds, W-8BEN (0–30% on US share), $100 Direct fee"],
          ["Etsy", "$0.20 listing + 6.5% transaction", "3%+$0.25 (US) to 4%+€0.30 (EU)", "Regulatory fee (0.05%–1.97%), Offsite Ads (12%/15%, $100 cap), 2.5% FX"],
          ["Roblox DevEx", "$0.0038 / earned Robux", "Wire / Tipalti payout", "30,000 Robux minimum, legacy $0.0035 vs standard $0.0038, team split"],
          ["Gumroad", "10% + $0.50 Direct / 30% Discover", "2.9% + $0.30 (Direct)", "Discover 30% channel cut, refunds, cross-border FX"],
          ["Whop", "0% Direct / 3% Marketplace", "2.7% + $0.30", "+1.5% international cards, +0.5% tax add-on, affiliate %"],
          ["Patreon", "10% Standard (8% Legacy / 5% Founders)", "2.9% + $0.30", "Apple iOS 30% in-app purchase fee if enabled"],
          ["TikTok Shop", "6% US (5% Jewelry/Pre-owned) / 9% UK", "Included in referral fee", "Optional Creator Affiliate % (5–30%), FBT shipping, Spark Ads, FX"],
          ["Upwork", "0%–15% Variable (locked per contract)", "$0 ACH / $0.99 Local / $2 PayPal", "Most contracts ~10%; Connects ($0.15 each), cross-border FX"],
          ["Fiverr", "20% Flat Seller Commission", "$0 PayPal / $1–$3 Bank", "Applies to gigs, extras & tips; buyers pay separate 5.5% fee"],
          ["YouTube", "45% Long-Form / 55% Shorts Cut", "AdSense Bank / Wire", "Creator keeps 55% Watch Page or 45% Shorts Pool; US W-8BEN tax on US views"],
          ["Stripe & PayPal", "0% Platform Fee (Payment Only)", "Stripe 2.9%+$0.30 / PayPal 3.49%+$0.49", "+1.5% international card, Stripe ACH 0.8% ($5 cap), FX conversion"],
        ],
        zh: [
          ["Steam", "30%（<$10M）/ 25% / 20%", "已包含在 Valve 分成内", "低价区定价差、税前含税 VAT、退款、W-8BEN 预提税（美国区 0–30%）、$100 上架押金"],
          ["Etsy", "$0.20 刊登费 + 6.5% 交易费", "3%+$0.25（美区）至 4%+€0.30（欧区）", "各国监管运营费（0.05%–1.97%）、站外广告（12%/15%，$100 封顶）、2.5% 汇损"],
          ["Roblox DevEx", "$0.0038 / 已赚取 Robux", "电汇 / Tipalti 提现", "最低 30,000 Robux 起提、旧版 $0.0035 与标准 $0.0038 对比、团队分成"],
          ["Gumroad", "直销 10% + $0.50 / 发现页 30%", "2.9% + $0.30（直销）", "Discover 发现页 30% 渠道分成、退款、跨境汇损"],
          ["Whop", "直销 0% / 市场 3%", "2.7% + $0.30", "+1.5% 国际卡附加费、+0.5% 税务处理附加项、分销佣金比例"],
          ["Patreon", "标准 10%（旧版 8% / 创始 5%）", "2.9% + $0.30", "开启 iOS 应用内购时额外扣除苹果 30% 抽成"],
          ["TikTok Shop", "美区 6%（二手/珠宝 5%）/ 英区 9%", "已包含在平台佣金内", "达人分销佣金（5–30%）、履约物流成本、广告投放、跨境汇损"],
          ["Upwork", "0%–15% 浮动服务费（签合同时锁定）", "$0 ACH / $0.99 本地银行 / $2 PayPal", "多数合同约 10%；投标 Connects（$0.15/个）、跨境汇损"],
          ["Fiverr", "固定 20% 卖家佣金", "$0 PayPal / $1–$3 银行提现", "含基础订单、加购与小费；买家另付 5.5% 平台服务费"],
          ["YouTube", "长视频抽成 45% / Shorts 抽成 55%", "AdSense 银行电汇", "创作者拿长视频 55% 或 Shorts 45%；美国观众部分按 W-8BEN 预提税"],
          ["Stripe & PayPal", "无平台抽成（纯支付通道）", "Stripe 2.9%+$0.30 / PayPal 3.49%+$0.49", "国际卡 +1.5%、Stripe ACH 0.8%（$5 封顶）、货币转换汇损"],
        ],
        ja: [
          ["Steam", "30%（$10M未満）/ 25% / 20%", "Valve 手数料に含む", "地域別価格差、控除前 VAT、返金、W-8BEN 源泉徴収（米国分 0–30%）、$100 登録料"],
          ["Etsy", "$0.20 出品料 + 6.5% 取引手数料", "3%+$0.25（米国）〜 4%+€0.30（欧州）", "規制運営費（0.05%–1.97%）、オフサイト広告（12%/15%、上限$100）、為替 2.5%"],
          ["Roblox DevEx", "$0.0038 / 獲得 Robux", "銀行送金 / Tipalti", "最低 30,000 Robux、旧 $0.0035 と標準 $0.0038 の比較、チーム分配"],
          ["Gumroad", "直販 10%+$0.50 / Discover 30%", "2.9% + $0.30（直販）", "Discover 30% 手数料、返金、海外為替コスト"],
          ["Whop", "直販 0% / マーケット 3%", "2.7% + $0.30", "国際カード +1.5%、税務アドオン +0.5%、アフィリエイト報酬率"],
          ["Patreon", "標準 10%（旧 8% / 創設 5%）", "2.9% + $0.30", "iOS アプリ内課金を有効にした場合の Apple 30% 手数料"],
          ["TikTok Shop", "米国 6%（一部5%）/ 英国 9%", "販売手数料に含む", "クリエイターアフィリエイト（5–30%）、FBT配送、広告費、為替コスト"],
          ["Upwork", "0%–15% 変動手数料（契約時固定）", "$0 ACH / $0.99 銀行 / $2 PayPal", "多くは約10%；Connects（$0.15/個）、為替コスト"],
          ["Fiverr", "一律 20% 出品者手数料", "$0 PayPal / $1–$3 銀行", "基本料金・オプション・チップに適用；購入者は別途 5.5% 負担"],
          ["YouTube", "通常動画 45% / ショート 55% 控除", "AdSense 銀行振込", "クリエイター取り分 55%（通常）/ 45%（ショート）；米国視聴者分 W-8BEN"],
          ["Stripe & PayPal", "プラットフォーム手数料 0%", "Stripe 2.9%+$0.30 / PayPal 3.49%+$0.49", "国際カード +1.5%、Stripe ACH 0.8%（上限$5）、為替手数料"],
        ],
        de: [
          ["Steam", "30% (<10 Mio. $) / 25% / 20%", "Im Valve-Anteil enthalten", "Regionalpreise, enthaltene MwSt., Rückerstattungen, W-8BEN (0–30% US-Anteil), 100 $ Gebühr"],
          ["Etsy", "0,20 $ Einstellung + 6,5% Transaktion", "3%+0,25 $ (US) bis 4%+0,30 € (EU)", "Regulierungsgebühr (0,05%–1,97%), Offsite Ads (12%/15%, max. 100 $), 2,5% FX"],
          ["Roblox DevEx", "0,0038 $ / verdienter Robux", "Überweisung / Tipalti", "Mindestens 30.000 Robux, Alt 0,0035 $ vs. Standard 0,0038 $, Team-Aufteilung"],
          ["Gumroad", "10% + 0,50 $ Direkt / 30% Discover", "2,9% + 0,30 $ (Direkt)", "30% Discover-Gebühr, Rückerstattungen, Fremdwährungsgebühren"],
          ["Whop", "0% Direkt / 3% Marktplatz", "2,7% + 0,30 $", "+1,5% internationale Karten, +0,5% Steuer-Add-on, Affiliate-%"],
          ["Patreon", "10% Standard (8% Alt / 5% Gründer)", "2,9% + 0,30 $", "30% Apple iOS In-App-Gebühr falls aktiviert"],
          ["TikTok Shop", "6% US (5% Schmuck) / 9% UK", "In Vermittlungsgebühr enthalten", "Creator-Affiliate (5–30%), FBT-Versand, Ads, FX"],
          ["Upwork", "0%–15% variabel (pro Vertrag fix)", "0 $ ACH / 0,99 $ Bank / 2 $ PayPal", "Meist ~10%; Connects (0,15 $/St.), Fremdwährung"],
          ["Fiverr", "20% pauschale Verkäuferprovision", "0 $ PayPal / 1–3 $ Bank", "Gilt für Gigs, Extras & Trinkgeld; Käufer zahlen 5,5% extra"],
          ["YouTube", "45% Langformat / 55% Shorts Abzug", "AdSense Banküberweisung", "Creator erhält 55% bzw. 45%; US-W-8BEN nur auf US-Aufrufe"],
          ["Stripe & PayPal", "0% Plattformgebühr (nur Zahlung)", "Stripe 2,9%+0,30 $ / PayPal 3,49%+0,49 $", "+1,5% internationale Karten, ACH 0,8% (max. 5 $), FX"],
        ],
        es: [
          ["Steam", "30% (<$10M) / 25% / 20%", "Incluido en el corte de Valve", "Precios regionales, IVA incluido, reembolsos, W-8BEN (0–30% parte EE.UU.), tarifa $100"],
          ["Etsy", "$0.20 publicación + 6.5% transacción", "3%+$0.25 (EE.UU.) a 4%+€0.30 (UE)", "Tarifa regulatoria (0.05%–1.97%), Offsite Ads (12%/15%, tope $100), 2.5% FX"],
          ["Roblox DevEx", "$0.0038 / Robux ganado", "Transferencia / Tipalti", "Mínimo 30,000 Robux, anterior $0.0035 vs estándar $0.0038, reparto de equipo"],
          ["Gumroad", "10% + $0.50 Directo / 30% Discover", "2.9% + $0.30 (Directo)", "30% comisión Discover, reembolsos, cambio de divisas"],
          ["Whop", "0% Directo / 3% Marketplace", "2.7% + $0.30", "+1.5% tarjetas internacionales, +0.5% impuestos, % de afiliados"],
          ["Patreon", "10% Estándar (8% Legado / 5% Fundadores)", "2.9% + $0.30", "30% comisión Apple iOS si las compras in-app están activas"],
          ["TikTok Shop", "6% EE.UU. (5% joyería) / 9% UK", "Incluido en la comisión", "Afiliados (5–30%), envío FBT, anuncios, FX"],
          ["Upwork", "0%–15% variable (fijo por contrato)", "$0 ACH / $0.99 Banco / $2 PayPal", "Mayoría ~10%; Connects ($0.15 c/u), FX"],
          ["Fiverr", "20% comisión fija de vendedor", "$0 PayPal / $1–$3 Banco", "Aplica a gigs, extras y propinas; comprador paga 5.5% aparte"],
          ["YouTube", "45% Videos largos / 55% Shorts", "AdSense Transferencia", "Creador recibe 55% / 45%; W-8BEN solo sobre vistas de EE.UU."],
          ["Stripe & PayPal", "0% comisión de plataforma", "Stripe 2.9%+$0.30 / PayPal 3.49%+$0.49", "+1.5% tarjeta internacional, ACH 0.8% (tope $5), FX"],
        ],
        fr: [
          ["Steam", "30% (<10 M$) / 25% / 20%", "Inclus dans la part Valve", "Prix régionaux, TVA incluse, remboursements, W-8BEN (0–30% part US), frais 100 $"],
          ["Etsy", "0,20 $ mise en ligne + 6,5% transaction", "3%+0,25 $ (US) à 4%+0,30 € (UE)", "Frais réglementaires (0,05%–1,97%), Offsite Ads (12%/15%, plafond 100 $), 2,5% FX"],
          ["Roblox DevEx", "0,0038 $ / Robux gagné", "Virement / Tipalti", "Seuil de 30 000 Robux, ancien 0,0035 $ vs standard 0,0038 $, partage d'équipe"],
          ["Gumroad", "10% + 0,50 $ Direct / 30% Discover", "2,9% + 0,30 $ (Direct)", "Commission Discover 30%, remboursements, frais de change"],
          ["Whop", "0% Direct / 3% Marketplace", "2,7% + 0,30 $", "+1,5% cartes internationales, +0,5% option fiscale, % affiliation"],
          ["Patreon", "10% Standard (8% Ancien / 5% Fondateurs)", "2,9% + 0,30 $", "Commission Apple iOS 30% si les achats intégrés sont activés"],
          ["TikTok Shop", "6% US (5% bijoux) / 9% UK", "Inclus dans la commission", "Affiliés (5–30%), expédition FBT, pub, FX"],
          ["Upwork", "0%–15% variable (fixé par contrat)", "0 $ ACH / 0,99 $ Banque / 2 $ PayPal", "Souvent ~10%; Connects (0,15 $), frais FX"],
          ["Fiverr", "20% commission vendeur fixe", "0 $ PayPal / 1–3 $ Banque", "Sur gigs, extras et pourboires ; l'acheteur paie 5,5% à part"],
          ["YouTube", "45% Vidéos longues / 55% Shorts", "Virement AdSense", "Créateur garde 55% / 45% ; W-8BEN uniquement sur vues US"],
          ["Stripe & PayPal", "0% frais de plateforme", "Stripe 2,9%+0,30 $ / PayPal 3,49%+0,49 $", "+1,5% carte internationale, ACH 0,8% (plafond 5 $), FX"],
        ],
      };
      const extraRef = (window.NT_EXTRA_REF_ROWS && (window.NT_EXTRA_REF_ROWS[state.lang] || window.NT_EXTRA_REF_ROWS.en)) || [];
      const refRows = [...(refRowsByLang[state.lang] || refRowsByLang.en), ...extraRef];
      document.getElementById("ref-table-body").innerHTML = refRows.map(r =>
        `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td><td>${escapeHtml(r[3])}</td></tr>`
      ).join("");

      // Guide
      document.getElementById("guide-title").textContent = L.guideTitle;
      document.getElementById("guide-intro").textContent = L.guideIntro;
      document.getElementById("guide-grid").innerHTML = L.guides.map(g =>
        `<div class="guide-card"><h3>${escapeHtml(g.t)}</h3><p>${escapeHtml(g.d)}</p></div>`
      ).join("");

      // FAQ (preserve dedicated landing page's own FAQ in EN to match JSON-LD, localize in ZH/other languages)
      document.getElementById("faq-title").textContent = L.faqTitle;
      const faqListEl = document.getElementById("faq-list");
      if (faqListEl) {
        if (faqListEl.dataset.pageFaq === "true" && !faqListEl.dataset.origFaqHtml) {
          faqListEl.dataset.origFaqHtml = faqListEl.innerHTML;
        }
        const curSlug = (window.location.pathname || "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
        const pageFaqZh = {
          "/steam-revenue-calculator": [
            { q: "Boxleiter 评论乘数法估算 Steam 销量准吗？", a: "Boxleiter 法通过「Steam 商店直购评论数 × 经验乘数（近年独立游戏约 30～35 倍，老游戏约 40～50 倍）」反推销量。NetTake 允许你自由拖动乘数和历史平均折扣滑块来测算合理区间。" },
            { q: "W-8BEN 美国预提税是按全球收入扣，还是只扣美国玩家？", a: "只扣美国买家的份额（通常占全球销量的 25%～35%）。中国大陆填对 W-8BEN 享 10% 协定税率，英/德/日/加为 0%，未填税表会被按 30% 预扣。" },
            { q: "$100 的 Steam Direct 上架费什么时候退还？", a: "当你的游戏在 Steam 商店的调整后总收入（Adjusted Gross）累计达到 $1,000 时，Valve 会自动将 $100 押金随月度结算退还。" },
          ],
          "/etsy-fee-calculator": [
            { q: "Etsy 向买家收的运费也会被抽 6.5% 交易费吗？", a: "会的。Etsy 的 6.5% 交易费同时作用于商品售价和向买家收取的运费（含礼品包装费）。" },
            { q: "Etsy 站外广告（Offsite Ads）$100 封顶怎么算？", a: "通过站外广告成交的订单收 15%（过去 365 天营收超 $10,000 的店铺强制开启但降至 12%），单笔订单最高封顶 $100。" },
            { q: "为什么非美国 Etsy 卖家实际扣费更高？", a: "英国、法国、加拿大、西班牙等国卖家还需承担各国监管运营费（0.05%–1.97%）、更高的本地支付费、卖家费用 VAT，以及不同币种结算时的 2.5% 汇损。" },
          ],
          "/etsy-fee-calculator-uk": [
            { q: "英国 Etsy 监管运营费（Regulatory Operating Fee）是多少？", a: "Etsy 对英国本土卖家按「商品售价 + 运费」额外加收 0.48% 的监管运营费，用于覆盖英国数字服务税与合规成本。" },
            { q: "英国 Etsy 卖家要为平台手续费多交 20% VAT 吗？", a: "是的。除非你已在 Etsy 后台填入有效的英国 VAT 税号，否则 Etsy 会对刊登费、交易费和站外广告费本身再加收 20% 增值税。" },
            { q: "英国区 Etsy Payments 支付手续费是多少？", a: "英国卖家使用 Etsy Payments 按含邮费和税费的订单总额收取 4% + £0.20（约合 $0.25）。" },
          ],
          "/roblox-devex-calculator": [
            { q: "目前 Roblox DevEx 最新兑换汇率是多少？", a: "更新后的标准 DevEx 汇率为 $0.0038 / 已赚取 Robux（10 万 Robux 可换 $380），高于旧版的 $0.0035（$350）。" },
            { q: "Roblox DevEx 最低提现门槛是多少？", a: "账户内至少需要 30,000 已赚取 Robux（Earned Robux），并完成邮箱验证和 Tipalti 收款账户绑定。" },
            { q: "DevEx 提现到海外或国内银行会有额外汇损吗？", a: "Roblox 通过 Tipalti 打款，按你选择的电汇、本地银行或 PayPal 渠道不同，可能产生固定转账费或 1%～3% 的币种转换汇差。" },
          ],
          "/gumroad-fee-calculator": [
            { q: "2027 年 Gumroad 每笔订单抽成多少？", a: "自有流量直销订单收 10% + $0.50，再叠加约 2.9% + $0.30 的支付处理费；通过 Gumroad Discover 发现页成交的订单统一抽成 30%。" },
            { q: "Gumroad 的 10% 抽成里包含信用卡手续费吗？", a: "不包含。直销订单的 Stripe / PayPal 通道费会在 10% + $0.50 之外单独扣除。" },
          ],
          "/whop-fee-calculator": [
            { q: "Whop 自有链接直销真的 0% 平台基础费吗？", a: "是的，自有流量直销基础平台费为 0%，但仍需支付银行卡处理费（美国本地 2.7% + $0.30，国际卡另加 1.5%）。" },
            { q: "Whop 市场（Marketplace）渠道怎么收费？", a: "通过 Whop 平台市场发现页带来的订单会收取市场渠道佣金，可在上方直接一键切换对比。" },
          ],
          "/patreon-fee-calculator": [
            { q: "苹果 iOS 30% 内购抽成对 Patreon 创作者有什么影响？", a: "粉丝在 Patreon iOS App 内新订阅会员时会被苹果抽取 30%；创作者可选择自行承担或开启 iOS 自动加价，也可引导粉丝用网页端订阅直接省掉 30%。" },
            { q: "为什么 $3～$5 的低价档位实际被扣比例特别高？", a: "因为每笔支付都有 $0.30 固定手续费——在 $5 档位里，单这一项固定费就吃掉 6%，叠加平台和比例费率后到手率会明显偏低。" },
          ],
        };
        if (faqListEl.dataset.pageFaq === "true" && state.lang === "en") {
          faqListEl.innerHTML = faqListEl.dataset.origFaqHtml;
        } else if (faqListEl.dataset.pageFaq === "true" && state.lang === "zh" && pageFaqZh[curSlug]) {
          faqListEl.innerHTML = pageFaqZh[curSlug].map(f =>
            `<details class="faq-item"><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`
          ).join("");
        } else {
          faqListEl.innerHTML = L.faqs.map(f =>
            `<details class="faq-item"><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`
          ).join("");
        }
      }


      // Deep-Dive SEO Section Localization (dynamically matches active platform on homepage & landing pages)
      const deepEl = document.querySelector(".seo-deep-dive");
      if (deepEl) {
        if (!deepEl.dataset.origHtml && deepEl.innerHTML.trim()) {
          deepEl.dataset.origHtml = deepEl.innerHTML;
        }
        deepEl.style.display = "";
        const platToSlug = {
          steam: "/steam-revenue-calculator",
          etsy: state.etsy.country === "UK" ? "/etsy-fee-calculator-uk" : "/etsy-fee-calculator",
          roblox: "/roblox-devex-calculator",
          gumroad: "/gumroad-fee-calculator",
          whop: "/whop-fee-calculator",
          patreon: "/patreon-fee-calculator",
          tiktok: "/tiktok-shop-fee-calculator",
          upwork: "/upwork-fee-calculator",
          fiverr: "/fiverr-fee-calculator",
          youtube: "/youtube-money-calculator",
          stripePaypal: "/stripe-paypal-fee-calculator",
          amazon: "/amazon-fba-calculator",
          ebay: "/ebay-fee-calculator",
          shopify: "/shopify-fee-calculator",
          twitch: "/twitch-payout-calculator",
          appstore: "/app-store-fee-calculator",
        };
        const pageSlug = (window.location.pathname || "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
        const slug = platToSlug[state.platform] || pageSlug;
        const isNativeStaticEn = state.lang === "en" && deepEl.dataset.origHtml && pageSlug === slug;
        if (true) {
        const deepI18n = {
          "/steam-revenue-calculator": {
            zh: {
              h2: "2027 年 Steam 游戏真实净收入是如何计算的？",
              p: "很多初次上架 Steam 的开发者会按「美区标价 × 销量 × 70%」估算收入。但实际全球结算中，扣除低价区定价差、含税 VAT、退款、Valve 分成与预提税后，最终打入银行卡的金额通常只有美区标价总额的 40%～52%。",
              formula: "实际银行到手 = [(标价总额 × (1 - 地区折扣) × (1 - 促销折扣)) - 含税 VAT - 退款] × (1 - Valve 阶梯分成) - (美区占比 × W-8BEN 税率) - 汇损",
              bullets: [
                ["全球低价区定价差：", "中国区、拉美、东南亚的 Steam 建议价通常比美区低 40%～55%，会明显拉低全球平均单价。"],
                ["税前含税 VAT：", "欧盟、英国、日本、澳洲标价已包含 10%～22% 增值税，Valve 会先扣除 VAT 再进行七三分成。"],
                ["Valve 阶梯分成：", "单款游戏调整后总收入 1,000 万美元以内抽 30%，1,000 万至 5,000 万抽 25%，超 5,000 万抽 20%。"],
                ["W-8BEN 协定省税：", "如实提交 W-8BEN 与税号后，美国区预提税可从 30% 降至 0%～15%（中国大陆为 10%），且仅针对美国买家份额征收。"],
              ],
            },
            ja: {
              h2: "2027年 Steam 実質手取り収益の計算ロジック",
              p: "Steam の収益は「米国定価 × 販売数 × 70%」で概算されがちですが、地域別価格差・内税VAT・返金・源泉徴収を差し引くと、実際の手取りは米国定価総額の40%〜52%程度になります。",
              formula: "実質手取り = [(定価総額 × (1 - 地域差) × (1 - セール)) - VAT - 返金] × (1 - Valve手数料) - (米国分 × W-8BEN) - 為替コスト",
              bullets: [
                ["地域別価格差：", "中国・南米・東南アジアの推奨価格は米国より40%〜55%低く設定される傾向があります。"],
                ["控除前 VAT：", "欧州・英国・日本などの内税VAT（10%〜22%）は Valve との分配前に差し引かれます。"],
                ["段階的手数料：", "$10M未満は30%、$10M〜$50Mは25%、$50M超は20%が適用されます。"],
                ["W-8BEN 条約適用：", "日米租税条約等の提出により、米国購入者分の源泉徴収を30%から0%に軽減できます。"],
              ],
            },
            de: {
              h2: "Wie Steam-Nettoauszahlungen 2027 wirklich berechnet werden",
              p: "Viele Entwickler rechnen einfach mit US-Preis × Verkäufe × 70 %. Tatsächlich landen nach Regionalpreisen, enthaltener MwSt., Rückerstattungen und Steuern meist nur 40 %–52 % des US-Listenpreises auf dem Konto.",
              formula: "Netto-Auszahlung = [(Brutto × (1 - Regionalrabatt) × (1 - Sale)) - MwSt. - Refunds] × (1 - Valve-Anteil) - (US-Anteil × W-8BEN) - FX",
              bullets: [
                ["Regionalpreise:", "Empfohlene Preise in China, Südamerika und Südostasien liegen oft 40 %–55 % unter dem US-Preis."],
                ["Enthaltene MwSt.:", "In der EU, UK und Japan zieht Valve 10 %–22 % MwSt. vor dem 70/30-Split ab."],
                ["Valve-Staffel:", "30 % bis 10 Mio. $, 25 % bis 50 Mio. $, danach 20 %."],
                ["W-8BEN-Abkommen:", "Reduziert die US-Quellensteuer auf den US-Umsatzanteil von 30 % auf 0 %–15 %."],
              ],
            },
            es: {
              h2: "Cómo se calcula realmente el pago neto de Steam en 2027",
              p: "En la práctica, los pagos globales de Steam suelen situarse entre el 40 % y el 52 % del precio de lista en EE. UU. tras descontar precios regionales, IVA incluido, reembolsos y retenciones.",
              formula: "Pago Neto = [(Bruto × (1 - Desc. Regional) × (1 - Oferta)) - IVA - Reembolsos] × (1 - Corte Valve) - (Parte EE.UU. × W-8BEN) - FX",
              bullets: [
                ["Precios regionales:", "Los precios sugeridos en China, LATAM y el Sudeste Asiático suelen ser un 40 %–55 % menores."],
                ["IVA incluido:", "En la UE, Reino Unido y Japón, Valve deduce el 10 %–22 % de IVA antes del reparto 70/30."],
                ["Tramos de Valve:", "30 % hasta $10M, 25 % de $10M a $50M y 20 % por encima de $50M."],
                ["Tratado W-8BEN:", "Reduce la retención de EE. UU. (solo sobre compradores de EE. UU.) del 30 % al 0 %–15 %."],
              ],
            },
            fr: {
              h2: "Comment sont réellement calculés les revenus nets Steam en 2027",
              p: "En pratique, les versements Steam représentent souvent 40 % à 52 % du prix catalogue US une fois les prix régionaux, la TVA incluse, les remboursements et la retenue fiscale déduits.",
              formula: "Versement Net = [(Brut × (1 - Remise Rég.) × (1 - Promo)) - TVA - Remb.] × (1 - Part Valve) - (Part US × W-8BEN) - FX",
              bullets: [
                ["Prix régionaux :", "Les prix conseillés en Chine, Amérique latine et Asie du Sud-Est sont souvent inférieurs de 40 %–55 %."],
                ["TVA incluse :", "Dans l'UE, au Royaume-Uni et au Japon, Valve déduit 10 %–22 % de TVA avant le partage 70/30."],
                ["Paliers Valve :", "30 % jusqu'à 10 M$, 25 % entre 10 M$ et 50 M$, puis 20 %."],
                ["Convention W-8BEN :", "Réduit la retenue américaine (uniquement sur les ventes US) de 30 % à 0 %–15 %."],
              ],
            },
          },
          "/etsy-fee-calculator": {
            zh: {
              h2: "2027 年 Etsy 卖家完整扣费公式解析",
              p: "Etsy 的各项费用计费基数不同：6.5% 交易费按「商品价 + 买家运费」计算，而 Etsy Payments 支付手续费按「含买家消费税/VAT 的整单总额」计算。",
              formula: "Etsy 总费用 = ($0.20 × 件数) + 6.5% × (商品 + 运费) + 支付手续费%(整单含税) + 固定费 + 监管费 + 站外广告(12%/15%，$100封顶) + 2.5% 汇损",
              bullets: [
                ["包邮定价陷阱：", "把运费包进商品价时，如果漏算 6.5% 交易费 + 支付费 + 潜在 15% 站外广告费，利润率会迅速被吞噬。"],
                ["年销超 $10,000 强制站外广告：", "超过阈值后无法关闭站外广告（费率 12%），建议点开上方「专业模式」倒推保本售价。"],
                ["英国卖家专用入口：", "英国卖家需额外叠加 0.48% 监管费与 20% 费用 VAT，可直接点击底部卡片进入英国专用计算器。"],
              ],
            },
            ja: {
              h2: "2027年 Etsy セラー手数料の完全計算式",
              p: "Etsy の6.5%取引手数料は商品価格＋送料にかかり、決済手数料は消費税・VAT込みの注文総額に対して計算されます。",
              formula: "Etsy 総手数料 = ($0.20 × 点数) + 6.5% × (商品 + 送料) + 決済手数料%(税込総額) + 固定費 + 規制費 + オフサイト広告(上限$100) + 為替2.5%",
              bullets: [
                ["送料無料の落とし穴：", "送料を価格に含める際は、6.5%・決済手数料・オフサイト広告を見込んで価格設定する必要があります。"],
                ["年商 $10,000 超の必須広告：", "オフサイト広告が12%で必須化されるため、詳細モードで損益分岐点を確認しましょう。"],
                ["英国セラー向け：", "英国の0.48%規制運営費と手数料への20% VATは専用の英国計算ページで確認できます。"],
              ],
            },
            de: {
              h2: "Vollständige Etsy-Gebührenformel (Stand 2027)",
              p: "Die 6,5 %-Transaktionsgebühr gilt für Artikel + Versand, während Etsy Payments auf den gesamten Bestellwert inklusive Käufersteuer berechnet wird.",
              formula: "Etsy-Gebühren = (0,20 $ × Menge) + 6,5 % × (Artikel + Versand) + Zahlung%(Gesamt inkl. Steuer) + Fixgebühr + Regulierung + Offsite Ads + 2,5 % FX",
              bullets: [
                ["Kostenloser Versand:", "Kalkulieren Sie 6,5 % + Zahlungsgebühren + mögliche 15 % Offsite Ads direkt in den Artikelpreis ein."],
                ["Pflicht-Offsite-Ads ab 10.000 $/Jahr:", "Nutzen Sie den Profi-Modus oben, um Ihren Mindestpreis mit 12 % Werbegebühr zu prüfen."],
                ["Verkauf aus UK:", "Nutzen Sie unseren UK-Rechner mit 0,48 % Regulierungsgebühr und 20 % MwSt. auf Gebühren."],
              ],
            },
            es: {
              h2: "Fórmula completa de comisiones de Etsy (2027)",
              p: "El 6.5 % de transacción se aplica sobre artículo + envío, mientras que Etsy Payments se cobra sobre el total del pedido incluyendo impuestos del comprador.",
              formula: "Comisiones Etsy = ($0.20 × Cant.) + 6.5 % × (Artículo + Envío) + Pago%(Total c/impuestos) + Fijo + Regulatoria + Offsite Ads + 2.5 % FX",
              bullets: [
                ["Envío gratis mal calculado:", "Incluir el envío en el precio sin contemplar el 6.5 % y Offsite Ads reduce drásticamente el margen."],
                ["Offsite Ads obligatorios (> $10,000/año):", "Usa el modo Avanzado para comprobar tu precio de equilibrio con la tasa del 12 %."],
                ["¿Vendes desde Reino Unido?:", "Usa nuestra calculadora específica de Etsy UK con 0.48 % de tarifa regulatoria y 20 % de IVA."],
              ],
            },
            fr: {
              h2: "Formule complète des frais vendeur Etsy (2027)",
              p: "Les 6,5 % de frais de transaction s'appliquent sur l'article + la livraison, tandis qu'Etsy Payments porte sur le total TTC payé par l'acheteur.",
              formula: "Frais Etsy = (0,20 $ × Qté) + 6,5 % × (Article + Port) + Paiement%(Total TTC) + Fixe + Réglementaire + Offsite Ads + 2,5 % FX",
              bullets: [
                ["Piège de la livraison gratuite :", "Intégrez bien les 6,5 %, le paiement et les 15 % d'Offsite Ads dans votre prix de vente."],
                ["Offsite Ads obligatoires (> 10 000 $/an) :", "Activez le mode Avancé pour calculer votre seuil de rentabilité à 12 %."],
                ["Vendeurs au Royaume-Uni :", "Utilisez notre calculateur Etsy UK préconfiguré avec 0,48 % de frais réglementaires et 20 % de TVA."],
              ],
            },
          },
          "/etsy-fee-calculator-uk": {
            zh: {
              h2: "英国 Etsy 卖家扣费详解（为什么通用美国计算器会少算 3%～4.5%）",
              p: "通用美国 Etsy 计算器默认按 3% + $0.25 支付费、0 监管费计算。但英国本土卖家实际每单都要多承担 3 项英国专属扣费：",
              formula: "英国 Etsy 费用 = $0.20 刊登费 + 6.5% 交易费 + 4% (+固定费) 英国支付费 + 0.48% 英国监管运营费 + 卖家费用 20% VAT（+ 2.5% 汇损）",
              bullets: [
                ["更高的英国支付手续费：", "英国 Etsy Payments 为 4% + 固定费（高于美国区的 3%），按含税订单总额扣除。"],
                ["0.48% 英国监管运营费：", "针对英国店铺自动加收，按商品价格 + 运费计算。"],
                ["卖家费用加收 20% VAT：", "未注册英国 VAT 税号的卖家，Etsy 会对平台自身收取的各项费用再加收 20% VAT（如已注册 VAT 可在专业模式关闭此项）。"],
              ],
            },
            ja: {
              h2: "英国 Etsy セラー専用手数料の解説（米国基準との差 3%〜4.5%）",
              p: "英国拠点の Etsy セラーには、米国向け計算ツールでは見落とされがちな3つの追加コストが発生します。",
              formula: "英国 Etsy 手数料 = $0.20 出品 + 6.5% 取引 + 4%(+固定) 英国決済 + 0.48% 英国規制費 + 手数料への20% VAT (+ 為替2.5%)",
              bullets: [
                ["英国決済手数料：", "米国の3%ではなく4%＋固定費が注文総額にかかります。"],
                ["0.48% 英国規制運営費：", "商品価格＋送料に対して自動課金されます。"],
                ["手数料への20% VAT：", "VAT未登録の英国セラーは Etsy 手数料自体にも20%のVATが加算されます。"],
              ],
            },
            de: {
              h2: "Etsy-Gebühren für UK-Verkäufer erklärt (+3 % bis 4,5 % gegenüber US)",
              p: "Standard-US-Rechner unterschätzen die Kosten britischer Shops deutlich, da in Großbritannien drei lokale Gebührenebenen hinzukommen:",
              formula: "UK Etsy-Gebühren = 0,20 $ Listing + 6,5 % Transaktion + 4 % (+Fix) UK-Zahlung + 0,48 % UK-Regulierung + 20 % MwSt. auf Gebühren",
              bullets: [
                ["Höhere UK-Zahlungsgebühr:", "4 % + Fixbetrag statt 3 % in den USA."],
                ["0,48 % UK-Regulierungsgebühr:", "Wird automatisch auf Artikelpreis + Versand erhoben."],
                ["20 % MwSt. auf Verkäufergebühren:", "Gilt für nicht umsatzsteuerlich registrierte UK-Verkäufer."],
              ],
            },
            es: {
              h2: "Comisiones de Etsy en Reino Unido (por qué las calculadoras de EE. UU. se quedan cortas)",
              p: "Los vendedores en Reino Unido pagan entre un 3 % y 4.5 % adicional en cada pedido debido a tres cargos locales:",
              formula: "Comisiones Etsy UK = $0.20 + 6.5 % + 4 % (+fijo) Pagos UK + 0.48 % Tarifa Regulatoria UK + 20 % IVA sobre comisiones",
              bullets: [
                ["Pagos UK más altos:", "4 % + comisión fija frente al 3 % de EE. UU."],
                ["0.48 % Tarifa Regulatoria UK:", "Aplicada automáticamente a precio del producto + envío."],
                ["20 % IVA sobre tarifas de vendedor:", "Aplicado salvo que tengas registro de IVA británico (reverse charge)."],
              ],
            },
            fr: {
              h2: "Frais vendeur Etsy UK expliqués (+3 % à 4,5 % par rapport aux US)",
              p: "Les vendeurs basés au Royaume-Uni supportent trois couches de frais locales absentes des calculateurs américains :",
              formula: "Frais Etsy UK = 0,20 $ + 6,5 % + 4 % (+fixe) Paiements UK + 0,48 % Frais réglementaires UK + 20 % TVA sur frais vendeur",
              bullets: [
                ["Paiements UK à 4 % :", "4 % + frais fixes contre 3 % aux États-Unis."],
                ["0,48 % de frais réglementaires UK :", "Appliqués sur le prix de l'article + les frais de port."],
                ["20 % de TVA sur les frais vendeur :", "Facturés par défaut si vous n'êtes pas assujetti à la TVA britannique."],
              ],
            },
          },
          "/roblox-devex-calculator": {
            zh: {
              h2: "2027 年 Roblox DevEx 提现汇率与分成公式",
              p: "并非账户里所有 Robux 都能提现，只有通过游戏通行证、开发者商品、互动收益或 UGC 销售赚取的「已赚取 Robux」满 30,000 才符合 DevEx 提现门槛。",
              formula: "DevEx 实际到手 (USD) = 已赚取 Robux × DevEx 汇率 ($0.0038 标准 / $0.0035 旧版) × 个人分成比例% × (1 - Tipalti/汇损%)",
              bullets: [
                ["新旧汇率差额：", "同样 100 万已赚取 Robux，标准 $0.0038 汇率可提现 $3,800，比旧版 $0.0035（$3,500）多拿 $300。"],
                ["团队多人分成：", "如果你和程序、建模、美术通过 Group Payouts 合作分成，在上方输入你的分成比例即可算出个人实际美元到手。"],
              ],
            },
            ja: {
              h2: "2027年 Roblox DevEx 換金レートと計算式",
              p: "DevEx 対象となるのはゲームパスや UGC 販売等で獲得した「Earned Robux」のみで、最低 30,000 Robux から申請可能です。",
              formula: "実質受取額 (USD) = 獲得 Robux × レート ($0.0038 標準 / $0.0035 旧) × 自分の配分% × (1 - Tipalti/為替%)",
              bullets: [
                ["新旧レート比較：", "100万 Robux で $3,800（旧レート $3,500 より $300 増）。"],
                ["チーム分配シミュレーション：", "複数人開発でのグループ配分率を入力して個人手取りを確認できます。"],
              ],
            },
            de: {
              h2: "Roblox DevEx Kurs & Auszahlungsformel (2027)",
              p: "Nur verdiente Robux (Earned Robux) ab dem Mindestbetrag von 30.000 Robux sind für Developer Exchange (DevEx) berechtigt.",
              formula: "Netto-DevEx (USD) = Verdiente Robux × Kurs (0,0038 $ / 0,0035 $) × Team-Anteil % × (1 - Tipalti/FX %)",
              bullets: [
                ["Standard vs. Alt:", "Bei 1.000.000 Robux bringt 0,0038 $ insgesamt 3.800 $ statt 3.500 $ (+300 $)."],
                ["Team-Aufteilung:", "Tragen Sie oben Ihren Gruppenanteil ein, um Ihre persönliche Auszahlung zu sehen."],
              ],
            },
            es: {
              h2: "Desglose de tasas y fórmula de Roblox DevEx (2027)",
              p: "Solo los Robux ganados (Earned Robux) a partir del mínimo de 30,000 Robux califican para retirar mediante DevEx.",
              formula: "Pago Neto DevEx (USD) = Robux Ganados × Tasa ($0.0038 / $0.0035) × % Equipo × (1 - Tipalti/FX %)",
              bullets: [
                ["Estándar vs. Anterior:", "Con 1,000,000 Robux obtienes $3,800 frente a $3,500 con la tasa anterior (+$300)."],
                ["Reparto en equipo:", "Introduce tu porcentaje de grupo para calcular tu ingreso individual en USD."],
              ],
            },
            fr: {
              h2: "Barème Roblox DevEx et formule de paiement (2027)",
              p: "Seuls les Robux gagnés (Earned Robux) à partir de 30 000 Robux sont éligibles au retrait via Developer Exchange (DevEx).",
              formula: "Versement Net DevEx (USD) = Robux Gagnés × Taux (0,0038 $ / 0,0035 $) × Part Équipe % × (1 - Tipalti/FX %)",
              bullets: [
                ["Standard vs Ancien :", "Pour 1 000 000 Robux, le taux à 0,0038 $ rapporte 3 800 $ contre 3 500 $ (+300 $)."],
                ["Partage d'équipe :", "Saisissez votre pourcentage de groupe pour voir votre part personnelle nette."],
              ],
            },
          },
          "/gumroad-fee-calculator": {
            zh: {
              h2: "Gumroad 直销与 Discover 发现页抽成对比（2027）",
              p: "因为 Gumroad 每笔直销订单都会收固定费用 $0.50 + 支付通道固定费 $0.30（合计 $0.80），客单价较低的数字商品（$5～$10 模板、电子书）实际综合费率会明显偏高。",
              formula: "直销净到手 = 总销售额 × (1 - 退款率) - (10% + $0.50) - (2.9% + $0.30) - 跨境汇损%",
              bullets: [
                ["低客单价放大扣费：", "卖 $5 的数字商品时，仅 $0.80 固定费就占掉 16%，叠加比例抽成后总扣费接近 29%。"],
                ["Discover 发现页 30%：", "通过 Gumroad 站内发现页成交的订单统一抽成 30%，建议同时对比 Whop（直销基础费 0%）的留存率。"],
              ],
            },
            ja: {
              h2: "Gumroad 直販 vs Discover 手数料の比較（2027）",
              p: "直販では1件ごとに $0.50 + $0.30（計 $0.80）の固定費がかかるため、低価格商品ほど実質手数料率が高くなります。",
              formula: "直販手取り = 総売上 × (1 - 返金率) - (10% + $0.50) - (2.9% + $0.30) - 為替コスト",
              bullets: [
                ["少額商品の影響：", "$5 の商品では固定費 $0.80 だけで 16% を占め、合計手数料は約29%に達します。"],
                ["Discover 30%：", "Gumroad Discover 経由の売上は一律 30% のプラットフォーム手数料がかかります。"],
              ],
            },
            de: {
              h2: "Gumroad Direktverkauf vs. Discover-Gebühren (2027)",
              p: "Durch 0,50 $ + 0,30 $ (0,80 $ Fixkosten) pro Direktverkauf ist die effektive Gebühr bei günstigen Produkten (5–10 $) deutlich höher.",
              formula: "Direkt-Netto = Brutto × (1 - Refund%) - (10 % + 0,50 $) - (2,9 % + 0,30 $) - FX%",
              bullets: [
                ["Kleinbetrags-Effekt:", "Bei einem 5-$-Produkt machen allein 0,80 $ Fixgebühren 16 % aus."],
                ["Discover-Kanal:", "Verkäufe über Gumroad Discover kosten pauschal 30 % Provision."],
              ],
            },
            es: {
              h2: "Gumroad Directo vs. Discover: cómo funcionan las comisiones (2027)",
              p: "Debido a los $0.80 fijos por venta directa ($0.50 + $0.30), los productos digitales baratos ($5–$10) sufren un porcentaje efectivo mucho más alto.",
              formula: "Neto Directo = Bruto × (1 - Reemb.%) - (10 % + $0.50) - (2.9 % + $0.30) - FX%",
              bullets: [
                ["Impacto en tickets bajos:", "En una venta de $5, los $0.80 fijos ya suponen un 16 % antes de los porcentajes."],
                ["Canal Discover:", "Las ventas procedentes de Gumroad Discover aplican una comisión fija del 30 %."],
              ],
            },
            fr: {
              h2: "Gumroad Direct vs Discover : calcul des frais (2027)",
              p: "Avec 0,80 $ de frais fixes par vente directe (0,50 $ + 0,30 $), les petits produits numériques (5–10 $) subissent un taux effectif élevé.",
              formula: "Net Direct = Brut × (1 - Remb.%) - (10 % + 0,50 $) - (2,9 % + 0,30 $) - FX%",
              bullets: [
                ["Impact sur les petits prix :", "Sur une vente à 5 $, 0,80 $ de frais fixes représentent déjà 16 %."],
                ["Canal Discover :", "Les ventes issues de Gumroad Discover sont soumises à 30 % de commission."],
              ],
            },
          },
          "/whop-fee-calculator": {
            zh: {
              h2: "2027 年 Whop 平台费率结构拆解",
              p: "Whop 凭借「自有流量直销 0% 平台基础费」成为 Gumroad 和 Patreon 的热门替代方案，但实际核算时仍需算清银行卡处理费、国际卡附加费与分销佣金。",
              formula: "Whop 净到手 = 总销售额 - 平台费 (直销 0% / 市场 3%) - 支付处理 (2.7% + $0.30) - 国际卡/税务附加费 - 分销佣金%",
              bullets: [
                ["国际买家附加费：", "非美国本土银行卡会额外加收 +1.5% 国际卡费用，可在上方「专业模式」按真实受众比例开启。"],
                ["分销返佣核算：", "如果你给推广达人开出 20%～30% 分销佣金，填入上方即可提前看清推广后的真实净利。"],
              ],
            },
            ja: {
              h2: "2027年 Whop の手数料構造",
              p: "Whop は直販リンクの基本手数料 0% が魅力ですが、決済手数料・国際カード加算・アフィリエイト報酬を含めて試算する必要があります。",
              formula: "Whop 手取り = 総売上 - プラットフォーム料 (直販0% / 市場3%) - 決済 (2.7%+$0.30) - 国際/税務加算 - アフィリエイト%",
              bullets: [
                ["国際カード加算：", "海外カード決済には +1.5% が加算されます。"],
                ["アフィリエイト設定：", "紹介報酬率を入力して最終利益率を事前に確認できます。"],
              ],
            },
            de: {
              h2: "Whop-Gebührenstruktur 2027 im Detail",
              p: "Whop bietet 0 % Basisgebühr auf eigene Direktlinks, doch Zahlungsgebühren, internationale Karten und Affiliate-Provisionen sollten sauber einkalkuliert werden.",
              formula: "Whop-Netto = Brutto - Plattform (0 % Direkt / 3 % Markt) - Karte (2,7 % + 0,30 $) - Intl./Steuer - Affiliate%",
              bullets: [
                ["Internationale Karten:", "+1,5 % Zuschlag bei grenzüberschreitenden Kartenzahlungen."],
                ["Affiliate-Programme:", "Tragen Sie Ihre Affiliate-Provision ein, um die echte Marge zu prüfen."],
              ],
            },
            es: {
              h2: "Estructura de comisiones de Whop en 2027",
              p: "Whop ofrece 0 % de comisión base en ventas directas, pero conviene modelar el procesamiento de tarjetas, recargos internacionales y afiliados.",
              formula: "Neto Whop = Bruto - Plataforma (0 % Directo / 3 % Mercado) - Tarjeta (2.7 % + $0.30) - Intl./Impuestos - Afiliados%",
              bullets: [
                ["Tarjetas internacionales:", "+1.5 % adicional en pagos con tarjetas extranjeras."],
                ["Comisiones de afiliados:", "Introduce el porcentaje de afiliados para validar tu margen neto real."],
              ],
            },
            fr: {
              h2: "Comprendre les frais Whop en 2027",
              p: "Whop propose 0 % de frais de base sur les ventes directes, tout en facturant le traitement bancaire, les cartes internationales et vos commissions d'affiliation.",
              formula: "Net Whop = Brut - Plateforme (0 % Direct / 3 % Marché) - Carte (2,7 % + 0,30 $) - Intl./Taxe - Affiliation%",
              bullets: [
                ["Cartes internationales :", "+1,5 % de supplément pour les acheteurs hors pays."],
                ["Affiliation :", "Renseignez votre taux d'affiliation pour vérifier votre marge nette finale."],
              ],
            },
          },
          "/patreon-fee-calculator": {
            zh: {
              h2: "2027 年 Patreon 档位抽成与苹果 iOS 30% 费用影响",
              p: "Patreon 创作者的实际到手率主要取决于两个因素：会员平均客单价（用来摊薄每笔 $0.30 的固定支付费），以及粉丝是通过网页端还是苹果 iOS App 内订阅。",
              formula: "月度净到手 = (档位价格 × 活跃会员数) - 平台档位抽成 (5%–11%) - 支付处理 (2.9% + $0.30/人) - 苹果 iOS 30%（如适用）- 汇损",
              bullets: [
                ["引导粉丝网页端订阅：", "在视频简介或推文里引导粉丝通过浏览器打开网页订阅，可直接省掉苹果 App Store 30% 的内购抽成。"],
                ["跨平台留存对比：", "你也可以把相同的会员人数切到 Whop 或 Gumroad 板块对比，直观查看哪个平台每月留存更高。"],
              ],
            },
            ja: {
              h2: "2027年 Patreon プラン手数料と Apple iOS 30% の影響",
              p: "Patreon の実質手取りは、平均プラン単価（$0.30 固定費の希釈）と、Web 経由か iOS アプリ内課金かによって大きく変わります。",
              formula: "月間手取り = (単価 × 会員数) - プラットフォーム料 (5%–11%) - 決済 (2.9% + $0.30/人) - Apple iOS 30% - 為替",
              bullets: [
                ["Web 経由の登録を案内：", "ブラウザ経由で登録してもらうことで Apple の 30% アプリ内課金手数料を回避できます。"],
                ["他プラットフォーム比較：", "同じ会員数で Whop や Gumroad と手取りを比較してみましょう。"],
              ],
            },
            de: {
              h2: "Patreon-Tarife & Einfluss der 30 % Apple iOS-Gebühr (2027)",
              p: "Ihr Netto-Auszahlungsbetrag hängt stark vom durchschnittlichen Tier-Preis (um die 0,30 $ Fixgebühr zu senken) und von Web- vs. iOS-Abos ab.",
              formula: "Monats-Netto = (Preis × Mitglieder) - Plattform (5 %–11 %) - Zahlung (2,9 % + 0,30 $) - Apple iOS 30 % - FX",
              bullets: [
                ["Web-Anmeldungen fördern:", "Abos über den Webbrowser vermeiden die 30 % Apple App-Store-Gebühr vollständig."],
                ["Plattformen vergleichen:", "Vergleichen Sie dieselbe Mitgliederzahl direkt mit Whop oder Gumroad."],
              ],
            },
            es: {
              h2: "Planes de Patreon e impacto del 30 % de Apple iOS (2027)",
              p: "Tu ingreso neto mensual depende del precio medio del nivel (para diluir los $0.30 fijos) y de si los miembros se suscriben por web o en la app de iOS.",
              formula: "Neto Mensual = (Precio × Miembros) - Plataforma (5 %–11 %) - Pago (2.9 % + $0.30) - Apple iOS 30 % - FX",
              bullets: [
                ["Fomenta suscripciones web:", "Suscribirse desde el navegador evita por completo la comisión del 30 % de Apple."],
                ["Compara plataformas:", "Prueba los mismos miembros en Whop o Gumroad para ver dónde conservas más ingresos."],
              ],
            },
            fr: {
              h2: "Offres Patreon et impact des 30 % d'Apple iOS (2027)",
              p: "Votre revenu net dépend fortement du prix moyen de vos paliers (pour diluer les 0,30 $ fixes) et du canal d'inscription (navigateur web vs app iOS).",
              formula: "Net Mensuel = (Prix × Membres) - Plateforme (5 %–11 %) - Paiement (2,9 % + 0,30 $) - Apple iOS 30 % - FX",
              bullets: [
                ["Encouragez l'inscription web :", "Passer par le navigateur évite intégralement les 30 % de commission Apple App Store."],
                ["Comparez les plateformes :", "Testez le même nombre de membres sur Whop ou Gumroad pour comparer votre net."],
              ],
            },
          },
        };
        const deepEn = {
          "/steam-revenue-calculator": {
            h2: "How Steam Net Payouts Are Actually Calculated in 2027",
            p: "Global Steam payouts typically settle at 40% to 52% of nominal US list price before local income tax because regional pricing, tax-inclusive VAT, refunds, Valve's cut, and W-8BEN withholding compound.",
            formula: "Net Bank Payout = [(List Gross × (1 - Regional Discount) × (1 - Promo)) - VAT - Refunds] × (1 - Valve Tier Cut) - (US Share × W-8BEN) - FX",
            bullets: [
              ["Regional Pricing Gap:", "Suggested prices in China, LATAM, and SEA are often 40%–55% below US list price."],
              ["Tax-Inclusive VAT:", "EU, UK, JP, and AU store prices include 10%–22% VAT deducted before Valve's 70/30 split."],
              ["W-8BEN Treaty Savings:", "Applies only to US buyer share (~35%), reducing withholding from 30% to 0%–15%."],
            ],
            ex: "Worked Example ($19.99 × 10,000 copies): $199,900 nominal list → ~$122,118 Adjusted Gross → ~$85,483 (0% treaty) or ~$82,491 (10% CN/KR treaty).",
          },
          "/etsy-fee-calculator": {
            h2: "Complete Etsy Seller Fee Formula (Updated for 2027)",
            p: "Etsy's 6.5% transaction fee applies to item price plus buyer shipping, while Etsy Payments applies to the total order including any buyer tax.",
            formula: "Total Etsy Fees = ($0.20 × Qty) + 6.5% × (Item + Shipping) + Payment Processing%(Order + Tax) + Flat Fee + Regulatory Fee + Offsite Ads ($100 cap) + 2.5% FX",
            bullets: [
              ["Free Shipping Pricing:", "Roll shipping + 6.5% + payment processing + potential 12%/15% Offsite Ads into your item price."],
              ["Target Profit Pricing:", "Switch to the Target Profit Pricing tab above to reverse-calculate your minimum listing price."],
            ],
            ex: "Worked Example ($45 item + $6 shipping, US seller): $51 total → $5.40 Etsy fees (10.6%) → $28.60 net profit after $12 COGS & $5 shipping label.",
          },
          "/etsy-fee-calculator-uk": {
            h2: "UK Etsy Seller Fees Explained (+3% to 4.5% vs. US)",
            p: "United Kingdom Etsy sellers pay 4% + fixed UK Etsy Payments, 0.48% UK Regulatory Operating Fee, and 20% VAT on seller fees (unless VAT-registered).",
            formula: "UK Etsy Fees = $0.20 Listing + 6.5% Transaction + 4% (+ fixed) UK Payments + 0.48% UK Regulatory Fee + 20% VAT on Seller Fees",
            bullets: [
              ["UK Payment Processing:", "4% + fixed fee per order vs. 3% in the US."],
              ["0.48% UK Regulatory Fee & 20% VAT:", "Automatically modeled when United Kingdom is selected."],
            ],
            ex: "Worked Example ($45 item + $6 shipping, UK seller): $6.89 total Etsy fees (13.5%, nearly 3% higher than an identical US order).",
          },
          "/roblox-devex-calculator": {
            h2: "Roblox DevEx Rate Breakdown & Payout Math (2027)",
            p: "Only earned Robux count toward the 30,000 Robux minimum cash-out threshold under Developer Exchange (DevEx).",
            formula: "Net DevEx Payout (USD) = Earned Robux × DevEx Rate ($0.0038 std / $0.0035 legacy) × Team Split % × (1 - Tipalti/FX %)",
            bullets: [
              ["Standard vs. Legacy:", "100,000 Robux pays $380 at $0.0038 vs. $350 at legacy $0.0035 (+$30)."],
              ["Team Splits:", "Enter your exact Group Payout share above to see personal USD take-home."],
            ],
            ex: "Worked Example (100,000 Earned Robux): $380.00 gross → $188.10 personal take-home with a 50% team split and 1% FX cost.",
          },
          "/gumroad-fee-calculator": {
            h2: "Gumroad Direct vs. Gumroad Discover Fee Math (2027)",
            p: "Direct sales charge 10% + $0.50 plus card processing (~2.9% + $0.30), while Gumroad Discover marketplace sales take a flat 30%.",
            formula: "Direct Sale Net = Gross × (1 - Refund%) - (10% + $0.50) - (2.9% + $0.30) - Cross-Border FX%",
            bullets: [
              ["Small-Ticket Impact:", "On a $5 sale, $0.80 in fixed fees alone equals 16% before percentage cuts."],
              ["Discover 30% Cut:", "Compare Direct vs. Discover in the dropdown above."],
            ],
            ex: "Worked Example ($29 × 100 sales = $2,900): Direct nets ~$2,445.90 (84.3%) vs. Discover ~$2,030.00 (70.0%)—a $415.90 gap.",
          },
          "/whop-fee-calculator": {
            h2: "Understanding Whop's 2027 Fee Structure",
            p: "Whop offers 0% base platform fee on Direct checkout links, plus payment processing (2.7% + $0.30 domestic) and optional international/tax/affiliate splits.",
            formula: "Whop Net = Gross - Platform Fee (0% Direct / 3% Marketplace) - Card Processing (2.7% + $0.30) - Intl/Tax Add-ons - Affiliate%",
            bullets: [
              ["International Buyers:", "Cross-border cards add +1.5% processing (toggle in Advanced mode)."],
              ["Affiliate Programs:", "Model creator affiliate splits directly above before launching."],
            ],
            ex: "Worked Example ($49 × 100 members = $4,900): Direct nets $4,737.70 (96.7%) vs. Marketplace $4,590.70 (93.7%).",
          },
          "/patreon-fee-calculator": {
            h2: "Patreon Platform Tiers & Apple iOS 30% Fee Impact (2027)",
            p: "Your effective Patreon take-home depends on average tier price (to dilute the $0.30 fixed processing fee) and web vs. Apple iOS sign-ups.",
            formula: "Monthly Net = (Tier Price × Members) - Platform Tier (5%–11%) - Payment Processing (2.9% + $0.30/member) - Apple iOS 30% (if enabled) - FX",
            bullets: [
              ["Encourage Web Sign-Ups:", "Subscribing via web browser avoids Apple's 30% App Store in-app commission completely."],
              ["Compare Creator Platforms:", "Test your same member count on Whop or Gumroad tabs above."],
            ],
            ex: "Worked Example ($10 × 200 members = $2,000/mo): Web nets $1,682/mo (84.1%) vs. ~$1,082/mo (54.1%) via Apple iOS without markup.",
          },
          "/tiktok-shop-fee-calculator": {
            h2: "How TikTok Shop Seller Referral Fees Work in 2026–2027",
            p: "TikTok Shop charges no monthly subscription fee — instead, sellers pay a per-order Referral Fee (6% US standard, 5% jewelry/pre-owned, or 9% UK) plus optional Creator Affiliate commissions.",
            formula: "US Referral Fee = (Item Price - Seller Discount + Buyer Shipping) × 6% (or 5%) | Net = Revenue - Referral - Affiliate - COGS - Shipping - Ads - FX",
            bullets: [
              ["US vs. UK Rates:", "US standard categories pay 6% (5% pre-owned/fine jewelry); UK standard categories pay 9%."],
              ["Creator Affiliate Commissions:", "Influencer affiliate rates (typically 10%–20%) are deducted separately on top of TikTok's referral fee."],
            ],
            ex: "Worked Example ($35 × 100 US orders = $3,500): After 6% referral (-$210), 10% affiliate (-$350), $9 COGS (-$900), $5.50 shipping (-$550), and 1.5% FX (-$44.10), net profit before ads is $1,445.90 (break-even ROAS 2.42x).",
          },
          "/upwork-fee-calculator": {
            h2: "Upwork's 0%–15% Variable Service Fee Explained",
            p: "Upwork replaced its legacy 20%/10%/5% tiers with a variable 0%–15% freelancer service fee locked per contract before you submit a proposal.",
            formula: "Net Payout = Contract Gross - (Gross × Locked Fee %) - Connects ($0.15 ea) - Withdrawal Fee - FX%",
            bullets: [
              ["Locked Per Contract:", "Most contracts cluster around 10%, shown upfront and locked for the full contract duration."],
              ["Overhead & Reverse Quotes:", "Factor in Connects ($0.15 each), withdrawal fees ($0 ACH to $50 Wire), and FX spread when quoting."],
            ],
            ex: "Worked Example ($1,000 at 10% locked fee): After -$100 fee, 12 Connects (-$1.80), and 1.5% FX (-$13.50), you net $884.70. Quote $1,130.06 to take home a full $1,000.",
          },
          "/fiverr-fee-calculator": {
            h2: "Fiverr Seller vs. Buyer Fee Breakdown",
            p: "Fiverr charges sellers a flat 20% commission on every completed order — including base gigs, Gig Extras, and client tips — with no volume discounts.",
            formula: "Seller Net = (Gig Price + Extras & Tips) × 80% - Promoted Gigs Ads - Withdrawal Fee - FX%",
            bullets: [
              ["Buyer Service Fee:", "Clients separately pay 5.5% (+ $3 small-order fee under $100) on top of your listed price."],
              ["14-Day Clearance:", "Standard funds clear in 14 days (7 days for eligible Level 1/2/Top Rated/Pro sellers)."],
            ],
            ex: "Worked Example (10 × $100 = $1,000): After 20% seller fee (-$200) and 2% FX (-$16), you net $784.00 ($78.40/order). Each client paid ~$105.50.",
          },
          "/youtube-money-calculator": {
            h2: "YouTube Partner Program Revenue Share & W-8BEN Tax Math",
            p: "Under YPP, creators keep 55% of net ad revenue on Long-Form Watch Page videos and 45% of their allocated Shorts Creator Pool share.",
            formula: "Creator AdSense = (Views / 1,000) × RPM | US W-8BEN Tax = AdSense × US Audience % × Treaty Rate (0%–30%)",
            bullets: [
              ["Long-Form vs. Shorts RPM:", "Long-form RPM commonly spans $2–$12+, while Shorts RPM typically lands between $0.01 and $0.10 per 1,000 views."],
              ["W-8BEN US-Only Withholding:", "Submitting Form W-8BEN limits US withholding to US-viewer earnings only (0% UK/CA/DE/JP, 10% CN)."],
            ],
            ex: "Worked Example (100,000 Long-Form views at $4.00 RPM): AdSense share is $400.00 (55% of ~$727.27 gross). With 35% US audience on a 10% treaty (-$14) and 1.5% FX (-$5.79), net is $380.21/mo.",
          },
          "/stripe-paypal-fee-calculator": {
            h2: "Stripe vs. PayPal Official US Commercial Fee Comparison",
            p: "Compare official US card, ACH, and international processing fees across Stripe and PayPal — plus exact reverse invoice amounts.",
            formula: "Stripe US Card = 2.9% + $0.30 | Stripe ACH = min(0.8%, $5.00) | PayPal Checkout = 3.49% + $0.49",
            bullets: [
              ["International Surcharges:", "Both Stripe and PayPal add +1.5% for international cards plus currency conversion spread."],
              ["High-Ticket ACH Savings:", "On a $2,000 US invoice, Stripe ACH ($5 cap) saves $65.29 compared to PayPal Checkout ($70.29)."],
            ],
            ex: "Worked Example (50 × $100 = $5,000): Stripe US Card nets $4,840.00 vs. PayPal Checkout $4,801.00 — Stripe saves $39.00.",
          },
        };
        if (window.NT_EXTRA_DEEP) {
          Object.entries(window.NT_EXTRA_DEEP).forEach(([k, langs]) => {
            if (langs.en) deepEn[k] = langs.en;
            deepI18n[k] = langs;
          });
        }
        Object.assign(deepI18n, {
          "/tiktok-shop-fee-calculator": {
            zh: {
              h2: "2026–2027 年 TikTok Shop 卖家佣金与利润如何计算？",
              p: "TikTok Shop 不收月租费，仅在订单成交时收取平台佣金（美区标准 6%、二手/精选珠宝 5%、英区标准 9%）。但实际做达人带货时，平台佣金与达人分销佣金叠加，很容易吞噬利润。",
              formula: "美区平台佣金 = (商品售价 - 卖家折扣 + 买家运费) × 6%（或 5%）| 净利润 = 订单收入 - 平台佣金 - 达人佣金 - COGS - 物流 - 广告 - 汇损",
              bullets: [
                ["美区与英区费率差异：", "美区绝大多数类目为 6%（二手/精选珠宝 5%）；英区标准类目已统一为 9%。"],
                ["达人分销佣金另计：", "你设置的达人带货佣金（常见 10%–20%）是在 TikTok 平台佣金之外额外扣除的。"],
              ],
            },
            ja: {
              h2: "TikTok Shop 販売手数料・利益の計算方法（2026–2027）",
              p: "TikTok Shop は月額固定費なしで販売時のみ手数料（米国6%・一部5%、英国9%）が発生します。クリエイターアフィリエイト報酬は別途差し引かれます。",
              formula: "米国手数料 = (商品価格 - 割引 + 購入者送料) × 6% | 純利益 = 売上 - 手数料 - アフィリエイト - 原価 - 配送 - 広告 - 為替",
              bullets: [
                ["米国・英国の料率：", "米国標準6%（中古・ジュエリー5%）、英国標準9%。"],
                ["クリエイター報酬：", "アフィリエイト料率（10%〜20%）はプラットフォーム手数料とは別枠です。"],
              ],
            },
            de: {
              h2: "TikTok Shop Gebühren & Gewinnrechnung (2026–2027)",
              p: "TikTok Shop erhebt keine Monatsgebühr, sondern pro Bestellung eine Vermittlungsgebühr (6% US, 5% Schmuck/Gebraucht, 9% UK) zuzüglich optionaler Creator-Affiliate-Provisionen.",
              formula: "US-Gebühr = (Preis - Rabatt + Käuferversand) × 6% | Gewinn = Umsatz - Gebühr - Affiliate - COGS - Versand - Ads - FX",
              bullets: [
                ["US vs. UK Tarife:", "USA Standard 6% (5% Schmuck/Gebraucht), UK Standard 9%."],
                ["Creator-Affiliate:", "Influencer-Provisionen (10%–20%) werden zusätzlich zur Plattformgebühr abgezogen."],
              ],
            },
            es: {
              h2: "Cómo funcionan las comisiones de TikTok Shop (2026–2027)",
              p: "TikTok Shop no cobra mensualidad: aplica una comisión por pedido completado (6% EE.UU., 5% joyería/segunda mano, 9% UK) más la comisión opcional de creadores afiliados.",
              formula: "Comisión EE.UU. = (Precio - Descuento + Envío comprador) × 6% | Neto = Ingresos - Comisión - Afiliados - COGS - Envío - Ads - FX",
              bullets: [
                ["Tarifas EE.UU. vs UK:", "EE.UU. 6% estándar (5% joyería/usados); Reino Unido 9% estándar."],
                ["Afiliados aparte:", "La comisión de creadores (10%–20%) se descuenta encima de la comisión de TikTok."],
              ],
            },
            fr: {
              h2: "Comment fonctionnent les frais TikTok Shop (2026–2027)",
              p: "TikTok Shop ne facture aucun abonnement mensuel : une commission s'applique par commande (6% US, 5% bijoux/occasion, 9% UK) en plus des commissions d'affiliation créateurs.",
              formula: "Commission US = (Prix - Remise + Port acheteur) × 6% | Net = Revenu - Commission - Affiliation - COGS - Port - Pub - FX",
              bullets: [
                ["Tarifs US vs UK :", "6% standard aux États-Unis (5% bijoux/occasion), 9% standard au Royaume-Uni."],
                ["Affiliation séparée :", "La commission créateur (10%–20%) s'ajoute aux frais de plateforme."],
              ],
            },
          },
          "/upwork-fee-calculator": {
            zh: {
              h2: "Upwork 最新 0%–15% 浮动服务费政策解析",
              p: "Upwork 已取消旧版 20%/10%/5% 阶梯抽成，全面改为 0%–15% 浮动自由职业者服务费。绝大多数合同集中在 10% 左右，并在投标或接单前向你展示并锁定整份合同。",
              formula: "净到手 = 合同总额 - (合同总额 × 锁定费率%) - Connects 成本 ($0.15/个) - 提现手续费 - 汇损%",
              bullets: [
                ["签合同时锁定费率：", "费率在提交 Proposal 时即已明示，合同生效后全程固定不变。"],
                ["别漏算隐性成本：", "投标 Connects、提现费（ACH $0 / 本地银行 $0.99 / PayPal $2 / 电汇 $50）与汇损都会拉低实际时薪。"],
              ],
            },
            ja: {
              h2: "Upwork 0%–15% 変動サービス手数料の仕組み",
              p: "Upwork は従来の段階制を廃止し、契約ごとに 0%〜15% の変動手数料（多くは約10%）を採用しています。提案提出前に料率が提示され、契約中は固定されます。",
              formula: "手取り = 契約額 - (契約額 × 固定料率%) - Connects ($0.15/個) - 出金手数料 - 為替%",
              bullets: [
                ["契約ごとに固定：", "提案時に表示された手数料率が契約終了まで維持されます。"],
                ["付随コスト：", "Connects 費用、出金手数料（ACH $0〜電信送金 $50）、為替スプレッドも考慮しましょう。"],
              ],
            },
            de: {
              h2: "Upworks variable Servicegebühr (0%–15%) erklärt",
              p: "Upwork hat das alte Stufenmodell durch eine variable Gebühr von 0%–15% ersetzt (meist ~10%), die vor Angebotsabgabe angezeigt und für den Vertrag fixiert wird.",
              formula: "Netto = Auftragswert - (Auftragswert × Gebühr%) - Connects (0,15 $) - Auszahlungsgebühr - FX%",
              bullets: [
                ["Pro Vertrag fixiert:", "Der exakte Satz wird vor dem Angebot angezeigt und bleibt vertraglich fest."],
                ["Nebenkosten beachten:", "Connects, Auszahlungsgebühren (0 $ ACH bis 50 $ Wire) und Wechselkursverluste mitkalkulieren."],
              ],
            },
            es: {
              h2: "Comisión variable de Upwork (0%–15%) explicada",
              p: "Upwork reemplazó sus antiguos niveles por una comisión variable de 0% a 15% (la mayoría ronda el 10%), visible antes de enviar tu propuesta y fija durante todo el contrato.",
              formula: "Neto = Contrato - (Contrato × Tarifa%) - Connects ($0.15 c/u) - Tarifa de retiro - FX%",
              bullets: [
                ["Fija por contrato:", "La tarifa exacta se bloquea al aceptar el contrato y no cambia."],
                ["Costos ocultos:", "Suma Connects, comisiones de retiro ($0 ACH a $50 Wire) y cambio de divisas."],
              ],
            },
            fr: {
              h2: "Frais variables Upwork (0%–15%) expliqués",
              p: "Upwork applique désormais des frais freelances variables de 0% à 15% (souvent autour de 10%), affichés avant la proposition et verrouillés pour toute la durée du contrat.",
              formula: "Net = Montant contrat - (Montant × Taux%) - Connects (0,15 $) - Frais de retrait - FX%",
              bullets: [
                ["Verrouillé par contrat :", "Le taux exact est indiqué avant soumission et reste fixe."],
                ["Frais annexes :", "Intégrez les Connects, frais de retrait (0 $ ACH à 50 $ virement) et le change."],
              ],
            },
          },
          "/fiverr-fee-calculator": {
            zh: {
              h2: "Fiverr 卖家固定 20% 佣金与买家费用全拆解",
              p: "Fiverr 对所有卖家统一收取固定 20% 佣金，涵盖基础 Gig 订单、加购项（Gig Extras）乃至客户打赏的小费，没有任何大额阶梯减免。",
              formula: "卖家净到手 = (基础价格 + 加购/小费) × 80% - 站内广告 - 提现手续费 - 汇损%",
              bullets: [
                ["买家另付 5.5% 服务费：", "客户结账时需额外支付 5.5%（百美元以下另加约 $3 小额费），不从你 80% 中扣，但会影响客户下单门槛。"],
                ["14 天结算期：", "普通卖家资金需等待 14 天清算才能提现（高等级或 Pro 卖家可缩短至 7 天）。"],
              ],
            },
            ja: {
              h2: "Fiverr 出品者 20% 手数料と購入者手数料の内訳",
              p: "Fiverr は基本料金・追加オプション・チップを含むすべての売上に一律 20% の出品者手数料を課します（ボリューム割引なし）。",
              formula: "出品者手取り = (Gig価格 + 追加/チップ) × 80% - 広告費 - 出金手数料 - 為替%",
              bullets: [
                ["購入者手数料 5.5%：", "購入者は別途 5.5%（少額注文は+$3）を支払います。"],
                ["14日間の精算期間：", "標準出品者は完了後14日（上位レベル/Proは7日）で出金可能になります。"],
              ],
            },
            de: {
              h2: "Fiverr Verkäufer- (20%) & Käufergebühren im Überblick",
              p: "Fiverr zieht Verkäufern pauschal 20% auf jeden Auftrag ab — inklusive Gig-Extras und Trinkgeldern, ohne Mengenrabatt.",
              formula: "Netto = (Gig-Preis + Extras & Trinkgeld) × 80% - Promoted Gigs - Auszahlung - FX%",
              bullets: [
                ["Käufergebühr 5,5%:", "Kunden zahlen zusätzlich 5,5% (plus ~3 $ bei Bestellungen unter 100 $)."],
                ["14 Tage Sperrfrist:", "Standard-Auszahlungen werden nach 14 Tagen (Top/Pro: 7 Tage) freigegeben."],
              ],
            },
            es: {
              h2: "Comisiones de Fiverr para vendedores (20%) y compradores",
              p: "Fiverr cobra una comisión fija del 20% a los vendedores en cada pedido, incluyendo Gig Extras y propinas, sin descuentos por volumen.",
              formula: "Neto vendedor = (Precio + Extras/Propinas) × 80% - Anuncios - Retiro - FX%",
              bullets: [
                ["Tarifa comprador 5.5%:", "El cliente paga 5.5% adicional (+ $3 en pedidos menores a $100)."],
                ["Retención de 14 días:", "Los fondos se liberan en 14 días (7 días para niveles superiores o Pro)."],
              ],
            },
            fr: {
              h2: "Frais Fiverr vendeur (20%) et acheteur détaillés",
              p: "Fiverr prélève une commission fixe de 20% sur chaque commande vendeur, y compris les Gig Extras et les pourboires, sans palier dégressif.",
              formula: "Net vendeur = (Prix + Extras/Pourboires) × 80% - Publicité - Retrait - FX%",
              bullets: [
                ["Frais acheteur 5,5% :", "Le client paie 5,5% en plus (+ 3 $ sous 100 $)."],
                ["Délai de 14 jours :", "Les fonds sont disponibles après 14 jours (7 jours pour vendeurs éligibles/Pro)."],
              ],
            },
          },
          "/youtube-money-calculator": {
            zh: {
              h2: "YouTube 合作伙伴计划分成与 W-8BEN 跨境税率解析",
              p: "加入 YPP 后，长视频创作者可拿 55% 广告净收入，YouTube Shorts 短视频拿创作者池分配额的 45%。非美国创作者还会遇到美国观众 W-8BEN 预提税。",
              formula: "创作者 AdSense 收入 = (播放量 / 1,000) × RPM | 美国预提税 = AdSense 收入 × 美国观众占比% × 协定税率 (0%–30%)",
              bullets: [
                ["长视频 vs Shorts RPM 差距大：", "长视频 RPM 常见 $2–$12+，而 Shorts 通常在每千次播放 $0.01–$0.10 之间。"],
                ["W-8BEN 仅扣美国观众份额：", "提交 W-8BEN 后，中国大陆创作者仅对美国观众产生的收益按 10% 预扣（英/日/加/德为 0%）。"],
              ],
            },
            ja: {
              h2: "YouTube 収益分配（55% / 45%）と W-8BEN 源泉徴収",
              p: "YPP では通常動画の広告収益の 55%、YouTube ショートのクリエイタープール配分の 45% がクリエイターに支払われます。",
              formula: "AdSense 収益 = (再生回数 / 1,000) × RPM | 米国源泉税 = AdSense × 米国視聴者率% × 条約税率",
              bullets: [
                ["通常動画とショートのRPM差：", "通常動画は $2〜$12+、ショートは 1,000 再生あたり $0.01〜$0.10 が目安です。"],
                ["W-8BEN 条約適用：", "日本居住者は日米租税条約により米国視聴者分の源泉徴収が 0% になります。"],
              ],
            },
            de: {
              h2: "YouTube YPP-Umsatzbeteiligung & W-8BEN Steuerlogik",
              p: "Im YouTube-Partnerprogramm erhalten Creator 55% der Werbeeinnahmen bei Langformat-Videos und 45% aus dem Shorts-Creator-Pool.",
              formula: "AdSense-Anteil = (Aufrufe / 1.000) × RPM | US-Steuer = AdSense × US-Anteil% × Abkommenssatz",
              bullets: [
                ["Langformat vs. Shorts RPM:", "Langformat liegt oft bei 2–12 $+ RPM, Shorts meist bei 0,01–0,10 $ pro 1.000 Aufrufe."],
                ["W-8BEN Vorteil:", "Mit W-8BEN entfällt für Deutschland/UK/Kanada die US-Quellensteuer (0%)."],
              ],
            },
            es: {
              h2: "Reparto de ingresos en YouTube (55% / 45%) y W-8BEN",
              p: "En YPP, los creadores reciben el 55% en videos largos y el 45% de su parte asignada del fondo de YouTube Shorts.",
              formula: "AdSense creador = (Vistas / 1,000) × RPM | Retención EE.UU. = AdSense × % EE.UU. × Tratado",
              bullets: [
                ["RPM largos vs Shorts:", "Videos largos suelen rendir $2–$12+ RPM; Shorts rondan $0.01–$0.10 por cada 1,000 vistas."],
                ["Solo audiencia EE.UU.:", "Con el formulario W-8BEN, la retención fiscal se aplica únicamente a vistas de Estados Unidos."],
              ],
            },
            fr: {
              h2: "Partage des revenus YouTube (55% / 45%) et taxe W-8BEN",
              p: "Dans le programme YPP, les créateurs perçoivent 55% sur les vidéos longues et 45% de leur part du pool YouTube Shorts.",
              formula: "Revenu AdSense = (Vues / 1 000) × RPM | Retenue US = AdSense × % vues US × Convention",
              bullets: [
                ["RPM longues vs Shorts :", "Les vidéos longues rapportent souvent 2–12 $+ RPM contre 0,01–0,10 $ pour les Shorts."],
                ["Retenue limitée aux vues US :", "Le formulaire W-8BEN limite la retenue fiscale aux seuls revenus issus des spectateurs américains."],
              ],
            },
          },
          "/stripe-paypal-fee-calculator": {
            zh: {
              h2: "Stripe vs. PayPal 官方美区商业收款费率对比",
              p: "对于出海 SaaS、独立开发者与外贸收款，支付通道手续费会在每笔订单上持续复利。同金额下对比 Stripe、PayPal 与 ACH 扣款，往往一年能省下数千美元。",
              formula: "Stripe 美区卡 = 2.9% + $0.30 | Stripe ACH = min(0.8%, $5.00 封顶) | PayPal Checkout = 3.49% + $0.49",
              bullets: [
                ["国际卡附加费：", "Stripe 与 PayPal 对国际卡均额外加收 +1.5%，若涉及跨币种结算还会叠加汇损。"],
                ["大额账单优先用 ACH：", "一笔 $2,000 美区客户账单，用 PayPal Checkout 要扣 $70.29，换成 Stripe ACH 封顶仅 $5.00，单笔立省 $65.29。"],
              ],
            },
            ja: {
              h2: "Stripe vs PayPal 公式米国決済手数料の比較",
              p: "SaaS や越境ECでは決済手数料の差が年間で大きなコストになります。カード・ACH・国際決済の公式料率を並べて比較できます。",
              formula: "Stripe 米国カード = 2.9% + $0.30 | Stripe ACH = 0.8% (上限 $5) | PayPal Checkout = 3.49% + $0.49",
              bullets: [
                ["国際カード加算：", "Stripe・PayPal ともに国際カードは +1.5%（通貨換算時はさらに為替手数料）が加算されます。"],
                ["高額請求は ACH：", "$2,000 の請求では Stripe ACH（上限 $5）が PayPal Checkout（$70.29）より $65.29 お得です。"],
              ],
            },
            de: {
              h2: "Stripe vs. PayPal: Offizielle US-Gebühren im Vergleich",
              p: "Vergleichen Sie offizielle US-Karten-, ACH- und Auslandsgebühren von Stripe und PayPal inklusive exakter Rückrechnung.",
              formula: "Stripe US-Karte = 2,9% + 0,30 $ | Stripe ACH = max. 5,00 $ (0,8%) | PayPal Checkout = 3,49% + 0,49 $",
              bullets: [
                ["Internationale Karten:", "Sowohl Stripe als auch PayPal berechnen +1,5% für internationale Karten plus Währungsumrechnung."],
                ["Hohe Rechnungen per ACH:", "Bei 2.000 $ spart Stripe ACH (5 $ Deckel) genau 65,29 $ gegenüber PayPal Checkout."],
              ],
            },
            es: {
              h2: "Comparativa oficial de comisiones Stripe vs. PayPal (EE.UU.)",
              p: "Compara tarifas oficiales de tarjetas, ACH y pagos internacionales en Stripe y PayPal con cálculo inverso exacto.",
              formula: "Stripe Tarjeta = 2.9% + $0.30 | Stripe ACH = máx. $5.00 (0.8%) | PayPal Checkout = 3.49% + $0.49",
              bullets: [
                ["Tarjetas internacionales:", "Tanto Stripe como PayPal añaden +1.5% en tarjetas internacionales más conversión de divisa."],
                ["Ahorro en facturas altas:", "En una factura de $2,000, Stripe ACH ($5 tope) ahorra $65.29 frente a PayPal Checkout."],
              ],
            },
            fr: {
              h2: "Comparatif officiel des frais Stripe vs. PayPal (US)",
              p: "Comparez les frais cartes, ACH et internationaux de Stripe et PayPal ainsi que le montant exact à facturer en calcul inversé.",
              formula: "Stripe Carte US = 2,9% + 0,30 $ | Stripe ACH = max 5,00 $ (0,8%) | PayPal Checkout = 3,49% + 0,49 $",
              bullets: [
                ["Cartes internationales :", "Stripe et PayPal ajoutent +1,5% sur les cartes internationales plus la conversion."],
                ["Factures élevées en ACH :", "Sur 2 000 $, Stripe ACH (plafond 5 $) économise 65,29 $ par rapport à PayPal Checkout."],
              ],
            },
          },
        });
        if (isNativeStaticEn) {
          deepEl.innerHTML = deepEl.dataset.origHtml;
        } else if (state.lang === "en" || !deepI18n[slug] || !deepI18n[slug][state.lang]) {
          const dEn = deepEn[slug];
          if (dEn) {
            deepEl.innerHTML = `
              <h2>${escapeHtml(dEn.h2)}</h2>
              <p>${escapeHtml(dEn.p)}</p>
              <div class="formula-box">${escapeHtml(dEn.formula)}</div>
              <ul>${dEn.bullets.map(b => `<li><strong>${escapeHtml(b[0])}</strong> ${escapeHtml(b[1])}</li>`).join("")}</ul>
              <div class="worked-example">${escapeHtml(dEn.ex)}</div>
            `;
          }
        } else {
          const d = deepI18n[slug][state.lang];
          const exZh = {
            "/steam-revenue-calculator": "真实算例（$19.99 × 10,000 份全球发售）：美区名义总额 $199,900，扣约 22% 地区价差（-$43,978）→ 约 11% 含税 VAT（-$17,151）→ 约 12% 退款（-$16,653）→ Valve 30% 分成（-$36,635），最终到手约 $85,483（0% 协定）或 $82,491（中国大陆 10% 协定），仅占名义标价总额的 41%～43%。",
            "/etsy-fee-calculator": "真实算例（$45 商品 + $6 买家运费，美国卖家）：订单总额 $51，扣除 $0.20 刊登 + $3.32 交易费（6.5%）+ $1.88 支付费 = 平台总扣 $5.40（10.6%）；再减 $12 物料与 $5 运费面单，实赚 $28.60（若触发 12% 站外广告则降至 $22.48）。",
            "/etsy-fee-calculator-uk": "真实算例（$45 商品 + $6 运费，英国未注册 VAT 卖家）：$51 订单共扣 $0.20 + $3.32（6.5%）+ $2.38 英国支付费（4%+固定）+ $0.24 英国监管费（0.48%）+ $0.75 卖家费用 20% VAT = $6.89（13.5%），比美国同价订单多扣近 3%。",
            "/roblox-devex-calculator": "真实算例（100,000 已赚取 Robux）：按新版 $0.0038 汇率可换 $380.00，比旧版 $0.0035（$350.00）多拿 $30；若团队 50% 分成并扣 1% 汇损，个人实收 $188.10。",
            "/gumroad-fee-calculator": "真实算例（$29 数字商品 × 100 单 = $2,900）：直销扣 10%+$0.50（$340）与卡费（$114.10），实收约 $2,445.90（84.3%）；若走 Discover 发现页（30% = -$870），仅剩 $2,030.00（70.0%），相差 $415.90。",
            "/whop-fee-calculator": "真实算例（$49 会员 × 100 人 = $4,900/月）：直销 0% 平台费仅扣卡费 $162.30，实收 $4,737.70（96.7%）；市场渠道 3%（-$147）实收 $4,590.70（93.7%）。",
            "/patreon-fee-calculator": "真实算例（$10 档位 × 200 会员 = $2,000/月）：网页端订阅扣标准 10%（-$200）与支付费（-$118）实收 $1,682/月（84.1%）；若走苹果 iOS App 内订阅且未加价（-30%），将骤降至 $1,082/月（54.1%）。",
            "/tiktok-shop-fee-calculator": "真实算例（$35 美区商品 × 100 单 = $3,500）：扣 6% 平台佣金（-$210）、10% 达人佣金（-$350）、$9 货本（-$900）、$5.50 物流（-$550）及 1.5% 汇损（-$44.10），广告前净利 $1,445.90（盈亏平衡 ROAS 2.42x）。",
            "/upwork-fee-calculator": "真实算例（$1,000 固定合同，10% 锁定费率）：扣 Upwork 服务费 -$100、12 个 Connects（-$1.80）及 1.5% 汇损（-$13.50），实收 $884.70。若想净拿满 $1,000，需报价 $1,130.06。",
            "/fiverr-fee-calculator": "真实算例（10 单 × $100 = $1,000）：Fiverr 固定抽 20%（-$200），PayPal 提现 $0、2% 汇损（-$16），实收 $784.00（每单 $78.40），客户实际结账约 $105.50/单。",
            "/youtube-money-calculator": "真实算例（10 万长视频播放，$4.00 RPM）：创作者 AdSense 分成 $400.00（占总广告收入 $727.27 的 55%）；35% 美国观众按 10% 协定预扣 -$14.00、1.5% 汇损 -$5.79，月到手 $380.21（年约 $4,562）。",
            "/stripe-paypal-fee-calculator": "真实算例（50 笔 × $100 = $5,000）：Stripe 美区卡扣 $160.00（实收 $4,840.00），PayPal Checkout 扣 $199.00（实收 $4,801.00）——同流水 Stripe 直接多省 $39.00。",
          };
          const exHtml = (state.lang === "zh" && (exZh[slug] || (d && d.ex))) ? `<div class="worked-example">${escapeHtml(exZh[slug] || d.ex)}</div>` : "";
          deepEl.innerHTML = `
            <h2>${escapeHtml(d.h2)}</h2>
            <p>${escapeHtml(d.p)}</p>
            <div class="formula-box">${escapeHtml(d.formula)}</div>
            <ul>${d.bullets.map(b => `<li><strong>${escapeHtml(b[0])}</strong> ${escapeHtml(b[1])}</li>`).join("")}</ul>
            ${exHtml}
          `;
        }
        }
      }

      // Header Nav & Categorized Platform Directory (Localized across all 6 languages)
      const dirEl = document.querySelector(".calc-directory");
      const dirI18n = {
        en: {
          heading: "All Platform & Fee Calculators (2027)",
          searchPh: "Search platforms (TikTok, Upwork, Stripe...)",
          empty: "No matching calculators found. Try “Steam”, “TikTok”, “Upwork”, or “Stripe”.",
          navTriggers: ["Gaming & Creators", "E-commerce", "Freelance & Payments"],
          groups: ["Gaming & Creators", "E-commerce & Social Shops", "Freelance, Digital Products & Payments"],
          items: {
            "/steam-revenue-calculator": ["Steam Revenue Calculator", "URL estimator, Boxleiter, VAT & W-8BEN"],
            "/roblox-devex-calculator": ["Roblox DevEx Calculator", "$0.0038 vs $0.0035 rate & team split"],
            "/youtube-money-calculator": ["YouTube Money & RPM Calculator", "55% Long-Form, 45% Shorts & US W-8BEN"],
            "/patreon-fee-calculator": ["Patreon Fee Calculator", "10% Standard & 30% Apple iOS fee"],
            "/tiktok-shop-fee-calculator": ["TikTok Shop Fee Calculator", "6% US / 9% UK referral, affiliate & ROAS"],
            "/etsy-fee-calculator": ["Etsy Fee Calculator (2027)", "Listing, 6.5% cut, Offsite Ads & FX"],
            "/etsy-fee-calculator-uk": ["Etsy Fee Calculator UK", "0.48% UK regulatory fee & 20% VAT"],
            "/upwork-fee-calculator": ["Upwork Fee Calculator", "0%–15% variable fee, Connects & reverse quote"],
            "/fiverr-fee-calculator": ["Fiverr Fee Calculator", "20% flat seller cut & 5.5% buyer fee reference"],
            "/stripe-paypal-fee-calculator": ["Stripe & PayPal Fee Calculator", "2.9%+$0.30 vs 3.49%+$0.49, ACH & reverse charge"],
            "/gumroad-fee-calculator": ["Gumroad Fee Calculator", "10%+$0.50 Direct vs 30% Discover cut"],
            "/whop-fee-calculator": ["Whop Fee Calculator", "0% Direct vs 3% Marketplace fees"],
          },
        },
        zh: {
          heading: "全站平台与费率计算器总览（2027）",
          searchPh: "搜索平台（TikTok、Upwork、Stripe...）",
          empty: "未找到匹配的计算器，试试搜索「Steam」「TikTok」「Upwork」或「Stripe」。",
          navTriggers: ["游戏与创作者", "跨境电商", "自由职业与收款"],
          groups: ["游戏与内容创作者", "跨境电商与社交小店", "自由职业、数字商品与支付通道"],
          items: {
            "/steam-revenue-calculator": ["Steam 收入与净利计算器", "链接估算、Boxleiter 乘数、VAT 与 W-8BEN"],
            "/roblox-devex-calculator": ["Roblox DevEx 提现计算器", "$0.0038 与 $0.0035 汇率对比及团队分成"],
            "/youtube-money-calculator": ["YouTube 收入与 RPM 计算器", "长视频 55%、Shorts 45% 与美国 W-8BEN 税"],
            "/patreon-fee-calculator": ["Patreon 创作者分成计算器", "标准 10% 与苹果 iOS 30% 抽成模拟"],
            "/tiktok-shop-fee-calculator": ["TikTok Shop 费用与利润计算器", "美区 6% / 英区 9%、达人佣金与平衡 ROAS"],
            "/etsy-fee-calculator": ["Etsy 费率与利润计算器", "刊登费、6.5% 抽成、站外广告与汇损"],
            "/etsy-fee-calculator-uk": ["Etsy 英国卖家专用计算器", "0.48% 英国监管费、4% 支付费与 20% VAT"],
            "/upwork-fee-calculator": ["Upwork 自由职业费用计算器", "0%–15% 浮动费率、Connects 与反推报价"],
            "/fiverr-fee-calculator": ["Fiverr 卖家佣金计算器", "固定 20% 抽成与 5.5% 买家实付参考"],
            "/stripe-paypal-fee-calculator": ["Stripe & PayPal 手续费计算器", "2.9%+$0.30 对比 3.49%+$0.49、ACH 与反推收费"],
            "/gumroad-fee-calculator": ["Gumroad 抽成计算器", "直销 10%+$0.50 与发现页 30% 对比"],
            "/whop-fee-calculator": ["Whop 费率计算器", "直销 0% 与市场 3% 费用拆解"],
          },
        },
        ja: {
          heading: "全プラットフォーム手数料計算ツール（2027）",
          searchPh: "プラットフォーム検索（TikTok, Upwork, Stripe...）",
          empty: "該当するツールが見つかりません。",
          navTriggers: ["ゲーム・クリエイター", "EC・ショップ", "フリーランス・決済"],
          groups: ["ゲーム・クリエイター", "EC・ソーシャルショップ", "フリーランス・デジタル販売・決済"],
          items: {
            "/steam-revenue-calculator": ["Steam 収益・手取り計算", "URL推定・Boxleiter・VAT・W-8BEN対応"],
            "/roblox-devex-calculator": ["Roblox DevEx 換金計算", "$0.0038 vs $0.0035比較・チーム分配"],
            "/youtube-money-calculator": ["YouTube 収益・RPM 計算", "通常動画55%・ショート45%・米国W-8BEN"],
            "/patreon-fee-calculator": ["Patreon 手数料計算", "標準10%・Apple iOS 30%手数料対応"],
            "/tiktok-shop-fee-calculator": ["TikTok Shop 手数料・利益計算", "米国6% / 英国9%・アフィリエイト・ROAS"],
            "/etsy-fee-calculator": ["Etsy 手数料・利益計算", "出品料・6.5%手数料・オフサイト広告・為替"],
            "/etsy-fee-calculator-uk": ["Etsy 英国セラー計算", "0.48%規制費・4%決済手数料・20% VAT"],
            "/upwork-fee-calculator": ["Upwork 手数料計算", "0%–15%変動手数料・Connects・逆算見積"],
            "/fiverr-fee-calculator": ["Fiverr 出品者手数料計算", "一律20%手数料・購入者5.5%目安"],
            "/stripe-paypal-fee-calculator": ["Stripe・PayPal 手数料比較", "2.9%+$0.30 vs 3.49%+$0.49・ACH・逆算"],
            "/gumroad-fee-calculator": ["Gumroad 手数料計算", "直販10%+$0.50 vs Discover 30%"],
            "/whop-fee-calculator": ["Whop 手数料計算", "直販0% vs マーケット3%比較"],
          },
        },
        de: {
          heading: "Alle Plattform- & Gebührenrechner (2027)",
          searchPh: "Plattform suchen (TikTok, Upwork, Stripe...)",
          empty: "Keine passenden Rechner gefunden.",
          navTriggers: ["Gaming & Creator", "E-Commerce", "Freelance & Zahlungen"],
          groups: ["Gaming & Creator", "E-Commerce & Social Shops", "Freelance, Digitalprodukte & Zahlungen"],
          items: {
            "/steam-revenue-calculator": ["Steam-Umsatzrechner", "URL-Schätzer, Boxleiter, MwSt. & W-8BEN"],
            "/roblox-devex-calculator": ["Roblox DevEx Rechner", "0,0038 $ vs. 0,0035 $ Kurs & Team-Split"],
            "/youtube-money-calculator": ["YouTube RPM & Einnahmen", "55% Langformat, 45% Shorts & US W-8BEN"],
            "/patreon-fee-calculator": ["Patreon-Gebührenrechner", "10 % Standard & 30 % Apple iOS"],
            "/tiktok-shop-fee-calculator": ["TikTok Shop Gebührenrechner", "6 % US / 9 % UK, Affiliate & Break-even ROAS"],
            "/etsy-fee-calculator": ["Etsy-Gebührenrechner (2027)", "Einstellgebühr, 6,5 %, Offsite Ads & FX"],
            "/etsy-fee-calculator-uk": ["Etsy-Gebührenrechner UK", "0,48 % UK-Gebühr & 20 % MwSt."],
            "/upwork-fee-calculator": ["Upwork-Gebührenrechner", "0%–15% variabel, Connects & Rückrechnung"],
            "/fiverr-fee-calculator": ["Fiverr-Gebührenrechner", "20 % pauschal & 5,5 % Käufergebühr"],
            "/stripe-paypal-fee-calculator": ["Stripe & PayPal Rechner", "2,9%+0,30 $ vs. 3,49%+0,49 $, ACH & Netto"],
            "/gumroad-fee-calculator": ["Gumroad-Gebührenrechner", "10 %+0,50 $ Direkt vs. 30 % Discover"],
            "/whop-fee-calculator": ["Whop-Gebührenrechner", "0 % Direkt vs. 3 % Marktplatz"],
          },
        },
        es: {
          heading: "Todas las Calculadoras de Comisiones (2027)",
          searchPh: "Buscar plataforma (TikTok, Upwork, Stripe...)",
          empty: "No se encontraron calculadoras coincidentes.",
          navTriggers: ["Juegos y Creadores", "E-commerce", "Freelance y Pagos"],
          groups: ["Juegos y Creadores", "E-commerce y Tiendas Sociales", "Freelance, Productos Digitales y Pagos"],
          items: {
            "/steam-revenue-calculator": ["Calculadora de Ingresos Steam", "URL, Boxleiter, IVA y retención W-8BEN"],
            "/roblox-devex-calculator": ["Calculadora Roblox DevEx", "Tasa $0.0038 vs $0.0035 y reparto"],
            "/youtube-money-calculator": ["Calculadora YouTube y RPM", "55% largos, 45% Shorts y W-8BEN EE.UU."],
            "/patreon-fee-calculator": ["Calculadora Patreon", "10 % Estándar y 30 % Apple iOS"],
            "/tiktok-shop-fee-calculator": ["Calculadora TikTok Shop", "6 % EE.UU. / 9 % UK, afiliados y ROAS"],
            "/etsy-fee-calculator": ["Calculadora Etsy (2027)", "Publicación, 6.5 %, Offsite Ads y FX"],
            "/etsy-fee-calculator-uk": ["Calculadora Etsy UK", "0.48 % tarifa UK y 20 % IVA"],
            "/upwork-fee-calculator": ["Calculadora Upwork", "0%–15% variable, Connects y cotización inversa"],
            "/fiverr-fee-calculator": ["Calculadora Fiverr", "20 % vendedor fijo y 5.5 % comprador"],
            "/stripe-paypal-fee-calculator": ["Calculadora Stripe y PayPal", "2.9%+$0.30 vs 3.49%+$0.49, ACH e inverso"],
            "/gumroad-fee-calculator": ["Calculadora Gumroad", "10 %+$0.50 Directo vs 30 % Discover"],
            "/whop-fee-calculator": ["Calculadora Whop", "0 % Directo vs 3 % Marketplace"],
          },
        },
        fr: {
          heading: "Tous les Calculateurs de Frais (2027)",
          searchPh: "Rechercher (TikTok, Upwork, Stripe...)",
          empty: "Aucun calculateur trouvé.",
          navTriggers: ["Jeux & Créateurs", "E-commerce", "Freelance & Paiements"],
          groups: ["Jeux & Créateurs", "E-commerce & Boutiques Sociales", "Freelance, Produits Numériques & Paiements"],
          items: {
            "/steam-revenue-calculator": ["Calculateur Revenus Steam", "Lien URL, Boxleiter, TVA et W-8BEN"],
            "/roblox-devex-calculator": ["Calculateur Roblox DevEx", "Taux 0,0038 $ vs 0,0035 $ et partage"],
            "/youtube-money-calculator": ["Calculateur YouTube & RPM", "55% longues, 45% Shorts et W-8BEN US"],
            "/patreon-fee-calculator": ["Calculateur Frais Patreon", "10 % Standard et 30 % Apple iOS"],
            "/tiktok-shop-fee-calculator": ["Calculateur TikTok Shop", "6 % US / 9 % UK, affiliés et ROAS"],
            "/etsy-fee-calculator": ["Calculateur Frais Etsy (2027)", "Mise en ligne, 6,5 %, Offsite Ads et FX"],
            "/etsy-fee-calculator-uk": ["Calculateur Frais Etsy UK", "0,48 % frais UK et 20 % TVA"],
            "/upwork-fee-calculator": ["Calculateur Frais Upwork", "0%–15% variable, Connects et devis inversé"],
            "/fiverr-fee-calculator": ["Calculateur Frais Fiverr", "20 % vendeur fixe et 5,5 % acheteur"],
            "/stripe-paypal-fee-calculator": ["Calculateur Stripe & PayPal", "2,9%+0,30 $ vs 3,49%+0,49 $, ACH et inversé"],
            "/gumroad-fee-calculator": ["Calculateur Frais Gumroad", "10 %+0,50 $ Direct vs 30 % Discover"],
            "/whop-fee-calculator": ["Calculateur Frais Whop", "0 % Direct vs 3 % Marketplace"],
          },
        },
      };
      const dPack = dirI18n[state.lang] || dirI18n.en;
      const P = pt();
      const extraCards = (window.NT_EXTRA_CARDS && (window.NT_EXTRA_CARDS[state.lang] || window.NT_EXTRA_CARDS.en)) || {};
      const allCardItems = Object.assign({}, dPack.items, extraCards);

      // Localize theme toggle button & FormatFuse Hero elements (if present on homepage)
      const themeBtn = document.getElementById("theme-toggle-btn");
      if (themeBtn) {
        const isDark = document.body.classList.contains("theme-dark");
        themeBtn.textContent = isDark ? `☀️ ${P.themeToLight || "Light"}` : `🌙 ${P.themeToDark || "Dark"}`;
      }
      const ffBadge = document.getElementById("ff-hero-badge-txt");
      if (ffBadge && P.heroBadge) ffBadge.textContent = P.heroBadge;
      const ffSearch = document.getElementById("ff-hero-search");
      if (ffSearch && P.searchPh) ffSearch.placeholder = P.searchPh;
      const ffTrust = document.getElementById("ff-trust-row");
      if (ffTrust && P.heroTrust) {
        ffTrust.innerHTML = P.heroTrust.map(s => `<span>${escapeHtml(s)}</span>`).join("");
      }

      const navTriggers = document.querySelectorAll(".header-nav .nav-trigger");
      navTriggers.forEach((btn, idx) => {
        const lbl = (P.navTriggers && P.navTriggers[idx]) || dPack.navTriggers[idx];
        if (lbl) {
          btn.innerHTML = `${escapeHtml(lbl)} <span class="nav-chevron" aria-hidden="true">&#9662;</span>`;
        }
      });
      document.querySelectorAll(".header-nav .nav-item").forEach(a => {
        const href = a.getAttribute("href");
        const pair = allCardItems[href];
        if (pair) {
          a.innerHTML = `${escapeHtml(pair[0])} <span class="nav-item-sub">${escapeHtml(pair[1])}</span>`;
        }
      });
      if (dirEl) {
        const h2 = dirEl.querySelector("h2");
        if (h2) h2.textContent = P.hubHeading || dPack.heading;
        const sub = document.getElementById("hub-sub");
        if (sub && P.hubSub) sub.textContent = P.hubSub;
        const sInp = document.getElementById("dir-search");
        if (sInp) sInp.placeholder = P.searchPh || dPack.searchPh;
        const eEl = document.getElementById("dir-empty");
        if (eEl) eEl.textContent = P.emptySearch || dPack.empty;
        const catMap = { all: P.catAll, gaming: P.catGaming, ecom: P.catEcom, freelance: P.catFreelance };
        dirEl.querySelectorAll(".hub-cat-pill").forEach(b => {
          const c = b.getAttribute("data-cat");
          if (catMap[c]) b.textContent = catMap[c];
        });
        // Render 17 Bento Cards with Bespoke Brand SVG Icons
        const bentoGrid = document.getElementById("bento-hub-grid");
        if (bentoGrid && window.NT_HUB_CATALOG && window.NT_BRAND_ICONS) {
          const curPath = (window.location.pathname || "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
          const activeCat = bentoGrid.dataset.cat || "all";
          const q = ((sInp && sInp.value) || (ffSearch && ffSearch.value) || "").trim().toLowerCase();
          let visCount = 0;
          bentoGrid.innerHTML = window.NT_HUB_CATALOG.map(item => {
            const pair = allCardItems[item.href] || [item.href, ""];
            const hay = (pair[0] + " " + pair[1] + " " + item.rate + " " + item.href).toLowerCase();
            const show = (activeCat === "all" || item.cat === activeCat) && (!q || hay.includes(q));
            if (show) visCount++;
            const ico = window.NT_BRAND_ICONS[item.href] || "";
            const isActive = item.href === curPath ? " active-page" : "";
            return `<a href="${item.href}" class="bento-card${isActive}" style="${show ? "" : "display:none"}">
              <div>
                <div class="bento-top">
                  <span class="brand-icon-box">${ico}</span>
                  <span class="bento-rate-pill">${escapeHtml(item.rate)}</span>
                </div>
                <div class="bento-name">${escapeHtml(pair[0])}</div>
                <p class="bento-desc">${escapeHtml(pair[1])}</p>
              </div>
              <div class="bento-foot"><span>${escapeHtml(P.openCalc || "Open Calculator")}</span><span>&rarr;</span></div>
            </a>`;
          }).join("");
          if (eEl) eEl.style.display = visCount === 0 ? "block" : "none";
        }
      }

      // Footer
      document.getElementById("footer-tagline").textContent = L.footerTagline;
      document.getElementById("foot-about").textContent = L.footAbout;
      document.getElementById("foot-contact").textContent = L.footContact;
      document.getElementById("foot-report").textContent = L.footReport;
      document.getElementById("foot-privacy").textContent = L.footPrivacy;
      document.getElementById("foot-terms").textContent = L.footTerms;
      document.getElementById("footer-disclaimer").textContent = L.footerDisclaimer;
    }

    function renderAll() {
      renderPlatformTabs();
      renderStaticContent();
      renderSteamGameCard();
      renderInputs();
      renderResults();
    }

    // =========================================================================
    // 9. SHAREABLE URL ENCODE / DECODE (WHITELISTED)
    // =========================================================================
    function buildShareUrl() {
      const u = new URL(window.location.href.split("?")[0]);
      u.searchParams.set("p", state.platform);
      u.searchParams.set("l", state.lang);
      u.searchParams.set("m", state.mode);
      const sub = state[state.platform];
      if (state.platform === "steam") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("un", sub.units);
        u.searchParams.set("tr", sub.treaty);
        u.searchParams.set("rd", sub.regDiscount);
        u.searchParams.set("pd", sub.promoDiscount);
        u.searchParams.set("vt", sub.vat);
        u.searchParams.set("rf", sub.refund);
        u.searchParams.set("fx", sub.fx);
      } else if (state.platform === "etsy") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("sh", sub.shipBuyer);
        u.searchParams.set("co", sub.cost);
        u.searchParams.set("lb", sub.shipLabel);
        u.searchParams.set("ct", sub.country);
        u.searchParams.set("qt", sub.qty);
        u.searchParams.set("of", sub.offsite);
      } else if (state.platform === "roblox") {
        u.searchParams.set("rb", sub.robux);
        u.searchParams.set("ti", sub.tier);
        u.searchParams.set("sp", sub.teamSplit);
      } else if (state.platform === "gumroad") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("sa", sub.sales);
        u.searchParams.set("ch", sub.channel);
      } else if (state.platform === "whop") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("sa", sub.sales);
        u.searchParams.set("pl", sub.plan);
      } else if (state.platform === "patreon") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("mb", sub.members);
        u.searchParams.set("pl", sub.plan);
        u.searchParams.set("io", sub.ios ? "1" : "0");
      } else if (state.platform === "tiktok") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("qt", sub.qty);
        u.searchParams.set("rg", sub.region);
        u.searchParams.set("co", sub.cogs);
        u.searchParams.set("af", sub.affiliatePct);
      } else if (state.platform === "upwork") {
        u.searchParams.set("am", sub.amount);
        u.searchParams.set("fe", sub.feePct);
        u.searchParams.set("wd", sub.withdrawal);
      } else if (state.platform === "fiverr") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("qt", sub.qty);
        u.searchParams.set("ex", sub.extras);
        u.searchParams.set("wd", sub.withdrawal);
      } else if (state.platform === "youtube") {
        u.searchParams.set("fm", sub.format);
        u.searchParams.set("vw", sub.views);
        u.searchParams.set("rm", sub.rpm);
        u.searchParams.set("tr", sub.treaty);
      } else if (state.platform === "stripePaypal") {
        u.searchParams.set("am", sub.amount);
        u.searchParams.set("qt", sub.qty);
        u.searchParams.set("ps", sub.preset);
      } else if (state.platform === "amazon") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("qt", sub.qty);
        u.searchParams.set("ct", sub.cat);
        u.searchParams.set("fb", sub.fbaTier);
        u.searchParams.set("co", sub.cogs);
      } else if (state.platform === "ebay") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("sh", sub.shipBuyer);
        u.searchParams.set("ct", sub.cat);
        u.searchParams.set("co", sub.cogs);
      } else if (state.platform === "shopify") {
        u.searchParams.set("ao", sub.aov);
        u.searchParams.set("or", sub.orders);
        u.searchParams.set("pl", sub.plan);
        u.searchParams.set("gw", sub.gateway);
      } else if (state.platform === "twitch") {
        u.searchParams.set("sb", sub.subs);
        u.searchParams.set("sp", sub.split);
        u.searchParams.set("bt", sub.bits);
        u.searchParams.set("ad", sub.ads);
      } else if (state.platform === "appstore") {
        u.searchParams.set("pr", sub.price);
        u.searchParams.set("un", sub.units);
        u.searchParams.set("ti", sub.tier);
      }
      return u.toString();
    }

    function hydrateFromUrl() {
      const q = new URLSearchParams(window.location.search);
      const p = q.get("p");
      if (p && PLATFORMS.some(x => x.id === p)) state.platform = p;
      const l = q.get("l");
      if (l && I18N[l]) state.lang = l;
      const m = q.get("m");
      if (m === "simple" || m === "advanced") state.mode = m;

      if (state.platform === "steam") {
        if (q.has("pr")) state.steam.price = clampNum(q.get("pr"), 0, 1000, state.steam.price);
        if (q.has("un")) state.steam.units = Math.round(clampNum(q.get("un"), 0, 50000000, state.steam.units));
        if (q.has("tr") && PLATFORM_CONFIG.steam.treaties.some(x => x.id === q.get("tr"))) state.steam.treaty = q.get("tr");
        if (q.has("rd")) state.steam.regDiscount = clampNum(q.get("rd"), 0, 70, state.steam.regDiscount);
        if (q.has("pd")) state.steam.promoDiscount = clampNum(q.get("pd"), 0, 75, state.steam.promoDiscount);
        if (q.has("vt")) state.steam.vat = clampNum(q.get("vt"), 0, 30, state.steam.vat);
        if (q.has("rf")) state.steam.refund = clampNum(q.get("rf"), 0, 50, state.steam.refund);
        if (q.has("fx")) state.steam.fx = clampNum(q.get("fx"), 0, 10, state.steam.fx);
      } else if (state.platform === "etsy") {
        if (q.has("pr")) state.etsy.price = clampNum(q.get("pr"), 0, 50000, state.etsy.price);
        if (q.has("sh")) state.etsy.shipBuyer = clampNum(q.get("sh"), 0, 5000, state.etsy.shipBuyer);
        if (q.has("co")) state.etsy.cost = clampNum(q.get("co"), 0, 50000, state.etsy.cost);
        if (q.has("lb")) state.etsy.shipLabel = clampNum(q.get("lb"), 0, 5000, state.etsy.shipLabel);
        if (q.has("ct") && PLATFORM_CONFIG.etsy.countries.some(x => x.code === q.get("ct"))) state.etsy.country = q.get("ct");
        if (q.has("qt")) state.etsy.qty = Math.round(clampNum(q.get("qt"), 1, 100000, 1));
        if (q.has("of") && ["none", "15", "12"].includes(q.get("of"))) state.etsy.offsite = q.get("of");
      } else if (state.platform === "roblox") {
        if (q.has("rb")) state.roblox.robux = Math.round(clampNum(q.get("rb"), 0, 500000000, state.roblox.robux));
        if (q.has("ti") && ["std", "leg", "high"].includes(q.get("ti"))) state.roblox.tier = q.get("ti");
        if (q.has("sp")) state.roblox.teamSplit = clampNum(q.get("sp"), 1, 100, 100);
      } else if (state.platform === "gumroad") {
        if (q.has("pr")) state.gumroad.price = clampNum(q.get("pr"), 0, 50000, state.gumroad.price);
        if (q.has("sa")) state.gumroad.sales = Math.round(clampNum(q.get("sa"), 0, 1000000, state.gumroad.sales));
        if (q.has("ch") && ["direct", "directHigh", "discover", "own"].includes(q.get("ch"))) state.gumroad.channel = q.get("ch");
      } else if (state.platform === "whop") {
        if (q.has("pr")) state.whop.price = clampNum(q.get("pr"), 0, 50000, state.whop.price);
        if (q.has("sa")) state.whop.sales = Math.round(clampNum(q.get("sa"), 0, 1000000, state.whop.sales));
        if (q.has("pl") && ["zero", "market"].includes(q.get("pl"))) state.whop.plan = q.get("pl");
      } else if (state.platform === "patreon") {
        if (q.has("pr")) state.patreon.price = clampNum(q.get("pr"), 1, 5000, state.patreon.price);
        if (q.has("mb")) state.patreon.members = Math.round(clampNum(q.get("mb"), 0, 500000, state.patreon.members));
        if (q.has("pl") && PLATFORM_CONFIG.patreon.plans[q.get("pl")]) state.patreon.plan = q.get("pl");
        if (q.has("io")) state.patreon.ios = q.get("io") === "1";
      } else if (state.platform === "tiktok") {
        if (q.has("pr")) state.tiktok.price = clampNum(q.get("pr"), 0, 50000, state.tiktok.price);
        if (q.has("qt")) state.tiktok.qty = Math.round(clampNum(q.get("qt"), 1, 1000000, state.tiktok.qty));
        if (q.has("rg") && PLATFORM_CONFIG.tiktok.regions[q.get("rg")]) state.tiktok.region = q.get("rg");
        if (q.has("co")) state.tiktok.cogs = clampNum(q.get("co"), 0, 50000, state.tiktok.cogs);
        if (q.has("af")) state.tiktok.affiliatePct = clampNum(q.get("af"), 0, 60, state.tiktok.affiliatePct);
      } else if (state.platform === "upwork") {
        if (q.has("am")) state.upwork.amount = clampNum(q.get("am"), 0, 500000, state.upwork.amount);
        if (q.has("fe")) state.upwork.feePct = clampNum(q.get("fe"), 0, 15, state.upwork.feePct);
        if (q.has("wd") && PLATFORM_CONFIG.upwork.withdrawals[q.get("wd")]) state.upwork.withdrawal = q.get("wd");
      } else if (state.platform === "fiverr") {
        if (q.has("pr")) state.fiverr.price = clampNum(q.get("pr"), 0, 20000, state.fiverr.price);
        if (q.has("qt")) state.fiverr.qty = Math.round(clampNum(q.get("qt"), 1, 10000, state.fiverr.qty));
        if (q.has("ex")) state.fiverr.extras = clampNum(q.get("ex"), 0, 10000, state.fiverr.extras);
        if (q.has("wd") && PLATFORM_CONFIG.fiverr.withdrawals[q.get("wd")]) state.fiverr.withdrawal = q.get("wd");
      } else if (state.platform === "youtube") {
        if (q.has("fm") && ["long", "shorts"].includes(q.get("fm"))) state.youtube.format = q.get("fm");
        if (q.has("vw")) state.youtube.views = Math.round(clampNum(q.get("vw"), 0, 500000000, state.youtube.views));
        if (q.has("rm")) state.youtube.rpm = clampNum(q.get("rm"), 0, 100, state.youtube.rpm);
        if (q.has("tr") && PLATFORM_CONFIG.steam.treaties.some(x => x.id === q.get("tr"))) state.youtube.treaty = q.get("tr");
      } else if (state.platform === "stripePaypal") {
        if (q.has("am")) state.stripePaypal.amount = clampNum(q.get("am"), 0, 500000, state.stripePaypal.amount);
        if (q.has("qt")) state.stripePaypal.qty = Math.round(clampNum(q.get("qt"), 1, 1000000, state.stripePaypal.qty));
        if (q.has("ps") && PLATFORM_CONFIG.stripePaypal.presets[q.get("ps")]) state.stripePaypal.preset = q.get("ps");
      } else if (state.platform === "amazon" && window.NT_PRO_CONFIG) {
        if (q.has("pr")) state.amazon.price = clampNum(q.get("pr"), 0, 50000, state.amazon.price);
        if (q.has("qt")) state.amazon.qty = Math.round(clampNum(q.get("qt"), 1, 1000000, state.amazon.qty));
        if (q.has("ct") && window.NT_PRO_CONFIG.amazon.categories[q.get("ct")]) state.amazon.cat = q.get("ct");
        if (q.has("fb") && window.NT_PRO_CONFIG.amazon.fbaTiers[q.get("fb")]) state.amazon.fbaTier = q.get("fb");
        if (q.has("co")) state.amazon.cogs = clampNum(q.get("co"), 0, 50000, state.amazon.cogs);
      } else if (state.platform === "ebay" && window.NT_PRO_CONFIG) {
        if (q.has("pr")) state.ebay.price = clampNum(q.get("pr"), 0, 100000, state.ebay.price);
        if (q.has("sh")) state.ebay.shipBuyer = clampNum(q.get("sh"), 0, 5000, state.ebay.shipBuyer);
        if (q.has("ct") && window.NT_PRO_CONFIG.ebay.categories[q.get("ct")]) state.ebay.cat = q.get("ct");
        if (q.has("co")) state.ebay.cogs = clampNum(q.get("co"), 0, 100000, state.ebay.cogs);
      } else if (state.platform === "shopify" && window.NT_PRO_CONFIG) {
        if (q.has("ao")) state.shopify.aov = clampNum(q.get("ao"), 0, 50000, state.shopify.aov);
        if (q.has("or")) state.shopify.orders = Math.round(clampNum(q.get("or"), 1, 1000000, state.shopify.orders));
        if (q.has("pl") && window.NT_PRO_CONFIG.shopify.plans[q.get("pl")]) state.shopify.plan = q.get("pl");
        if (q.has("gw") && ["sp", "3rd"].includes(q.get("gw"))) state.shopify.gateway = q.get("gw");
      } else if (state.platform === "twitch" && window.NT_PRO_CONFIG) {
        if (q.has("sb")) state.twitch.subs = Math.round(clampNum(q.get("sb"), 0, 500000, state.twitch.subs));
        if (q.has("sp") && window.NT_PRO_CONFIG.twitch.splits[q.get("sp")]) state.twitch.split = q.get("sp");
        if (q.has("bt")) state.twitch.bits = Math.round(clampNum(q.get("bt"), 0, 10000000, state.twitch.bits));
        if (q.has("ad")) state.twitch.ads = clampNum(q.get("ad"), 0, 500000, state.twitch.ads);
      } else if (state.platform === "appstore" && window.NT_PRO_CONFIG) {
        if (q.has("pr")) state.appstore.price = clampNum(q.get("pr"), 0, 5000, state.appstore.price);
        if (q.has("un")) state.appstore.units = Math.round(clampNum(q.get("un"), 0, 50000000, state.appstore.units));
        if (q.has("ti") && window.NT_PRO_CONFIG.appstore.tiers[q.get("ti")]) state.appstore.tier = q.get("ti");
      }
    }

    function copyShareLink() {
      const url = buildShareUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => showToast(t().shareCopied)).catch(() => {
          window.prompt("Copy URL:", url);
        });
      } else {
        window.prompt("Copy URL:", url);
      }
    }

    // =========================================================================
    // 10. GLOBAL EVENT BINDINGS & INIT
    // =========================================================================
    document.getElementById("lang-select").addEventListener("change", function () {
      if (I18N[this.value]) {
        state.lang = this.value;
        try { localStorage.setItem("nt_lang", this.value); } catch {}
        renderAll();
      }
    });

    document.getElementById("mode-simple-btn").addEventListener("click", () => {
      state.mode = "simple";
      renderAll();
    });
    document.getElementById("mode-advanced-btn").addEventListener("click", () => {
      state.mode = "advanced";
      renderAll();
    });
    document.getElementById("toggle-adv-link").addEventListener("click", () => {
      state.mode = state.mode === "simple" ? "advanced" : "simple";
      renderAll();
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      const fresh = getDefaultState();
      state[state.platform] = fresh[state.platform];
      document.getElementById("steam-url-input").value = "";
      document.getElementById("steam-fetch-msg").innerHTML = "";
      renderAll();
    });

    document.getElementById("share-btn").addEventListener("click", copyShareLink);
    document.getElementById("mob-share-btn").addEventListener("click", copyShareLink);
    document.getElementById("mob-jump-btn").addEventListener("click", () => {
      const el = document.getElementById("results-anchor");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("steam-fetch-btn").addEventListener("click", () => {
      fetchSteamGame(document.getElementById("steam-url-input").value, false);
    });
    document.getElementById("steam-url-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        fetchSteamGame(e.target.value, false);
      }
    });

    // Dark / Light Studio Theme Init (Defaults to sleek FormatFuse Dark Studio)
    (function initTheme() {
      let saved = "dark";
      try { saved = localStorage.getItem("nt_theme") || "dark"; } catch {}
      document.body.classList.toggle("theme-dark", saved !== "light");
      const btn = document.getElementById("theme-toggle-btn");
      if (btn) {
        btn.addEventListener("click", () => {
          const nowDark = document.body.classList.toggle("theme-dark");
          try { localStorage.setItem("nt_theme", nowDark ? "dark" : "light"); } catch {}
          renderStaticContent();
        });
      }
    })();

    // Category Filter Pills & Synced Spotlight Search for 17-Tool Bento Hub
    document.querySelectorAll(".hub-cat-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".hub-cat-pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const grid = document.getElementById("bento-hub-grid");
        if (grid) grid.dataset.cat = btn.getAttribute("data-cat") || "all";
        renderStaticContent();
      });
    });

    const ffSearch = document.getElementById("ff-hero-search");
    const dirSearch = document.getElementById("dir-search");
    if (ffSearch) {
      ffSearch.addEventListener("input", () => {
        if (dirSearch) dirSearch.value = ffSearch.value;
        renderStaticContent();
      });
      ffSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const hub = document.getElementById("all-calculators");
          if (hub) hub.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (dirSearch) {
      dirSearch.addEventListener("input", () => {
        if (ffSearch) ffSearch.value = dirSearch.value;
        renderStaticContent();
      });
    }

    hydrateFromUrl();
    renderAll();

    // Header category dropdown toggles (touch/click support)
    document.querySelectorAll(".nav-dropdown .nav-trigger").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const parent = btn.closest(".nav-dropdown");
        const wasOpen = parent.classList.contains("open");
        document.querySelectorAll(".nav-dropdown.open").forEach(d => d.classList.remove("open"));
        if (!wasOpen) parent.classList.add("open");
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown.open").forEach(d => d.classList.remove("open"));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".nav-dropdown.open").forEach(d => d.classList.remove("open"));
      }
    });

    // Auto-detect visitor language from Cloudflare edge IP (/api/geo) when user has not explicitly chosen a language
    (function applyIpLanguageIfUnset() {
      const q = new URLSearchParams(window.location.search);
      if (q.has("l")) return;
      try {
        if (localStorage.getItem("nt_lang")) return;
        const cachedGeo = sessionStorage.getItem("nt_geo_lang");
        if (cachedGeo && I18N[cachedGeo]) {
          if (state.lang !== cachedGeo) {
            state.lang = cachedGeo;
            renderAll();
          }
          return;
        }
      } catch {}
      fetch("/api/geo", { headers: { "Accept": "application/json" } })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && data.ok && data.lang && I18N[data.lang]) {
            try { sessionStorage.setItem("nt_geo_lang", data.lang); } catch {}
            if (state.lang !== data.lang) {
              state.lang = data.lang;
              renderAll();
            }
          }
        })
        .catch(() => {});
    })();
  })();
