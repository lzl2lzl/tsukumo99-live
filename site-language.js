(function () {
  "use strict";

  var STORAGE_KEY = "tsukumo99.site.language";
  var VALID = { cn: true, jp: true, en: true };
  var savedLanguage = readStoredLanguage();
  var current = readUrlLanguage() || savedLanguage || "cn";
  var observer = null;
  var sharedCopy = {
    cn: {
      disclaimer: "非官方粉丝同人企划，与任何真实艺人、乐队、场馆或票务平台无关，仅供娱乐。所有场次、地址、座位、票券、商品与支付均为虚构模拟。不收集用户信息，不涉及真实支付。",
      creditWeb: "网页设计", creditVisual: "主视觉", creditSound: "音乐与音效",
      burger: "菜单", close: "关闭菜单", cheer: "挥舞荧光棒", language: "语言"
    },
    jp: {
      disclaimer: "本サイトは非公式のファン企画であり、実在する出演者、バンド、会場、チケット販売事業者とは関係ありません。公演、住所、座席、チケット、商品、決済はすべて架空のシミュレーションです。個人情報の収集や実際の決済は行いません。",
      creditWeb: "ウェブデザイン", creditVisual: "メインビジュアル", creditSound: "音楽・効果音",
      burger: "メニュー", close: "メニューを閉じる", cheer: "ペンライトを振る", language: "言語"
    },
    en: {
      disclaimer: "This is an unofficial fan-made project for entertainment only and is not affiliated with any real performers, bands, venues or ticketing platforms. All shows, addresses, seats, tickets, goods and payment flows are fictional simulations. No personal information is collected and no real payment is made.",
      creditWeb: "Web design", creditVisual: "Key visual", creditSound: "Music & SFX",
      burger: "Menu", close: "Close menu", cheer: "Wave the glow sticks", language: "Language"
    }
  };

  function syncSharedCopy() {
    if (!document.querySelector("[data-site-copy]")) return;
    var copy = sharedCopy[current];
    document.querySelectorAll("[data-site-copy]").forEach(function (el) {
      el.textContent = copy[el.dataset.siteCopy];
    });
    ["burger", "close", "cheer"].forEach(function (id) {
      var button = document.getElementById(id);
      if (button) button.setAttribute("aria-label", copy[id]);
    });
    document.querySelectorAll(".menu-lang, .topbar .lang").forEach(function (group) {
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", copy.language);
    });
  }

  function normalize(value) {
    value = String(value || "").toLowerCase();
    if (value === "zh" || value === "zh-cn" || value === "zh-hans") return "cn";
    if (value === "ja" || value === "ja-jp") return "jp";
    return VALID[value] ? value : null;
  }

  function readUrlLanguage() {
    try {
      return normalize(new URL(window.location.href).searchParams.get("lang"));
    } catch (error) {
      return null;
    }
  }

  function readStoredLanguage() {
    try {
      return normalize(window.localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return null;
    }
  }

  function storeLanguage(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {}
  }

  function htmlLanguage(lang) {
    return lang === "jp" ? "ja" : lang === "en" ? "en" : "zh-CN";
  }

  function updateCurrentUrl(lang) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch (error) {}
  }

  function routeUrl(raw, lang) {
    if (!raw || raw.charAt(0) === "#" || /^(?:mailto:|tel:|javascript:|data:)/i.test(raw)) return raw;
    try {
      var url = new URL(raw, document.baseURI);
      if (url.origin !== window.location.origin || !/\.html$/i.test(url.pathname)) return raw;
      url.searchParams.set("lang", normalize(lang) || current);
      return url.pathname + url.search + url.hash;
    } catch (error) {
      return raw;
    }
  }

  function collect(root, selector) {
    var nodes = [];
    if (root && root.nodeType === 1 && root.matches(selector)) nodes.push(root);
    if (root && root.querySelectorAll) nodes = nodes.concat(Array.prototype.slice.call(root.querySelectorAll(selector)));
    return nodes;
  }

  function sync(root) {
    collect(root || document, "a[href]").forEach(function (link) {
      var next = routeUrl(link.getAttribute("href"), current);
      if (next && next !== link.getAttribute("href")) link.setAttribute("href", next);
    });
    collect(root || document, "button[data-lang]").forEach(function (button) {
      var active = normalize(button.getAttribute("data-lang")) === current;
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function emitChange(lang) {
    try {
      document.dispatchEvent(new CustomEvent("dizlanguagechange", { detail: { lang: lang } }));
    } catch (error) {}
  }

  function set(lang, options) {
    lang = normalize(lang);
    if (!lang) return current;
    options = options || {};
    current = lang;
    window.DiZLang = lang;
    document.documentElement.lang = htmlLanguage(lang);
    storeLanguage(lang);
    if (options.updateUrl !== false) updateCurrentUrl(lang);
    sync(document);
    syncSharedCopy();
    if (options.emit !== false) emitChange(lang);
    return current;
  }

  function boot() {
    sync(document);
    syncSharedCopy();
    if (window.MutationObserver && !observer) {
      observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          Array.prototype.forEach.call(mutation.addedNodes || [], function (node) {
            if (node.nodeType === 1) sync(node);
          });
        });
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  window.DiZLanguage = {
    hadSavedLanguage: !!savedLanguage,
    get: function () { return current; },
    set: set,
    url: routeUrl,
    sync: sync
  };

  set(current, { emit: false });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button[data-lang]") : null;
    if (button) set(button.getAttribute("data-lang"));
  }, true);

  window.addEventListener("popstate", function () {
    var next = readUrlLanguage() || readStoredLanguage() || "cn";
    if (next !== current) set(next, { updateUrl: false });
  });
})();
