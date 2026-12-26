/* Kikitore / English by Ear — 34-Language Worldwide Auto-Switcher (incl. Arabic & Hebrew RTL) */
(() => {
  const SUPPORTED_LANGS = [
    { code: "ja", label: "日本語" },
    { code: "en", label: "English" },
    { code: "ko", label: "한국어" },
    { code: "zh-Hans", label: "简体中文" },
    { code: "zh-Hant", label: "繁體中文" },
    { code: "es", label: "Español" },
    { code: "fr", label: "Français" },
    { code: "de", label: "Deutsch" },
    { code: "pt-BR", label: "Português (BR)" },
    { code: "pt-PT", label: "Português (PT)" },
    { code: "it", label: "Italiano" },
    { code: "vi", label: "Tiếng Việt" },
    { code: "th", label: "ไทย" },
    { code: "id", label: "Bahasa Indonesia" },
    { code: "ar", label: "العربية" },
    { code: "hi", label: "हिन्दी" },
    { code: "ru", label: "Русский" },
    { code: "tr", label: "Türkçe" },
    { code: "pl", label: "Polski" },
    { code: "nl", label: "Nederlands" },
    { code: "sv", label: "Svenska" },
    { code: "da", label: "Dansk" },
    { code: "fi", label: "Suomi" },
    { code: "nb", label: "Norsk" },
    { code: "cs", label: "Čeština" },
    { code: "sk", label: "Slovenčina" },
    { code: "hu", label: "Magyar" },
    { code: "ro", label: "Română" },
    { code: "hr", label: "Hrvatski" },
    { code: "uk", label: "Українська" },
    { code: "el", label: "Ελληνικά" },
    { code: "he", label: "עברית" },
    { code: "ms", label: "Bahasa Melayu" },
    { code: "ca", label: "Català" }
  ];

  const CODE_SET = new Set(SUPPORTED_LANGS.map((l) => l.code));
  const RTL_SET = new Set(["ar", "he"]);
  const STORAGE_KEY = "kikitore_site_lang";
  const APP_STORE_JP = "https://apps.apple.com/jp/app/id6846575203";
  const APP_STORE_GLOBAL = "https://apps.apple.com/app/id6846575203";

  const cache = new Map();
  let currentLang = "ja";

  function getBasePath() {
    const el = document.querySelector("script[data-i18n-base]");
    return el ? el.getAttribute("data-i18n-base").replace(/\/+$/, "") : "assets/i18n";
  }

  function resolveSingle(raw) {
    if (!raw || typeof raw !== "string") return null;
    const norm = raw.trim().replace(/_/g, "-");
    if (CODE_SET.has(norm)) return norm;

    const lower = norm.toLowerCase();
    for (const code of CODE_SET) {
      if (code.toLowerCase() === lower) return code;
    }

    if (lower.startsWith("zh")) {
      if (
        lower.includes("hant") ||
        lower.includes("-tw") ||
        lower.includes("-hk") ||
        lower.includes("-mo")
      ) {
        return "zh-Hant";
      }
      return "zh-Hans";
    }
    if (lower.startsWith("pt")) {
      return lower.includes("-pt") ? "pt-PT" : "pt-BR";
    }
    if (lower === "no" || lower.startsWith("no-") || lower.startsWith("nb") || lower.startsWith("nn")) {
      return "nb";
    }
    if (lower === "in" || lower.startsWith("in-") || lower.startsWith("id")) {
      return "id";
    }
    if (lower === "iw" || lower.startsWith("iw-") || lower.startsWith("he")) {
      return "he";
    }
    if (lower.startsWith("ms") || lower.startsWith("zsm")) {
      return "ms";
    }

    const base = lower.split("-")[0];
    if (CODE_SET.has(base)) return base;
    return null;
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const urlLang = resolveSingle(params.get("lang"));
    if (urlLang) return urlLang;

    try {
      const saved = resolveSingle(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) {
      // Ignore storage access restrictions
    }

    const prefs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];

    for (const pref of prefs) {
      const matched = resolveSingle(pref);
      if (matched) return matched;
    }
    return "en";
  }

  async function loadDict(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const url = `${getBasePath()}/${encodeURIComponent(lang)}.json`;
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
    const data = await res.json();
    cache.set(lang, data);
    return data;
  }

  function populateSwitcher(selectEl) {
    if (!selectEl || selectEl.options.length === SUPPORTED_LANGS.length) return;
    selectEl.innerHTML = "";
    for (const item of SUPPORTED_LANGS) {
      const opt = document.createElement("option");
      opt.value = item.code;
      opt.textContent = item.label;
      selectEl.appendChild(opt);
    }
  }

  function applyDict(lang, data) {
    const strings = data && data.strings ? data.strings : {};
    const dir = (data && data.dir) || (RTL_SET.has(lang) ? "rtl" : "ltr");
    currentLang = lang;

    document.documentElement.lang = lang;
    document.documentElement.dir = dir;

    const page = document.body ? document.body.getAttribute("data-page") : null;
    if (page) {
      const pageTitle = strings[`meta.${page}.title`];
      if (pageTitle) document.title = pageTitle;
      const pageDesc = strings[`meta.${page}.desc`];
      const metaDesc = document.querySelector('meta[name="description"]');
      if (pageDesc && metaDesc) metaDesc.setAttribute("content", pageDesc);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(strings, key)) {
        el.textContent = strings[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (Object.prototype.hasOwnProperty.call(strings, key)) {
        el.innerHTML = strings[key];
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      if (Object.prototype.hasOwnProperty.call(strings, key)) {
        el.setAttribute("alt", strings[key]);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (Object.prototype.hasOwnProperty.call(strings, key)) {
        el.setAttribute("aria-label", strings[key]);
      }
    });

    const storeHref = lang === "ja" ? APP_STORE_JP : APP_STORE_GLOBAL;
    document.querySelectorAll("[data-appstore-link]").forEach((el) => {
      el.setAttribute("href", storeHref);
    });

    try {
      const currentParams = new URLSearchParams(window.location.search);
      if (currentParams.has("lang")) {
        document.querySelectorAll("a[href]").forEach((a) => {
          const rawHref = a.getAttribute("href");
          if (!rawHref || rawHref.startsWith("#") || /^(https?:|mailto:|tel:|javascript:)/i.test(rawHref)) {
            return;
          }
          const u = new URL(rawHref, window.location.href);
          if (u.origin === window.location.origin) {
            u.searchParams.set("lang", lang);
            a.setAttribute("href", u.pathname + u.search + u.hash);
          }
        });
      }
    } catch (_) {
      // Ignore URL parsing errors
    }

    const switcher = document.getElementById("lang-switcher");
    if (switcher && switcher.value !== lang) {
      switcher.value = lang;
    }

    window.KikitoreI18n = {
      lang,
      dir,
      strings,
      setLang
    };

    window.dispatchEvent(
      new CustomEvent("kikitore:langchange", {
        detail: { lang, dir, strings }
      })
    );
  }

  async function setLang(rawLang, persist = true) {
    const lang = resolveSingle(rawLang) || "en";
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {
        // Ignore storage errors
      }
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.set("lang", lang);
          window.history.replaceState(null, "", url.toString());
        }
      } catch (_) {
        // Ignore history errors
      }
    }

    try {
      const dict = await loadDict(lang);
      applyDict(lang, dict);
    } catch (err) {
      if (lang !== "en") {
        try {
          const fallback = await loadDict("en");
          applyDict("en", fallback);
        } catch (_) {
          // Keep static Japanese HTML if offline fetch fails
        }
      }
    } finally {
      document.documentElement.classList.remove("i18n-loading");
    }
  }

  async function init() {
    const switcher = document.getElementById("lang-switcher");
    populateSwitcher(switcher);

    const initial = detectInitialLang();
    if (switcher) {
      switcher.value = initial;
      switcher.addEventListener("change", (e) => {
        setLang(e.target.value, true);
      });
    }

    if (initial === "ja") {
      document.documentElement.classList.remove("i18n-loading");
      // Pre-register minimal state; fetch ja.json lazily only if user switches away and back
      window.KikitoreI18n = { lang: "ja", dir: "ltr", strings: null, setLang };
      return;
    }

    // Load target language dictionary immediately
    await setLang(initial, false);
  }

  // Expose API early
  window.KikitoreI18n = { lang: currentLang, dir: "ltr", strings: null, setLang };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
