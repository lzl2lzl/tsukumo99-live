(() => {
  const source = new URLSearchParams(location.search).get("cp33");
  const key = "tsukumo-table-return";
  const routes = ["games", "item/glassBird", "item/live"];
  let route = routes.includes(source) ? source : "";
  try {
    if (route) sessionStorage.setItem(key, route);
    else if (document.referrer.startsWith(location.origin + location.pathname.split("/").slice(0, 2).join("/") + "/") ||
      performance.getEntriesByType("navigation")[0]?.type === "reload") route = sessionStorage.getItem(key);
    else sessionStorage.removeItem(key);
  } catch {}
  if (!routes.includes(route)) return;
  const link = document.createElement("a");
  link.href = "https://lzl2lzl.github.io/tsukumo-table/#" + route;
  link.textContent = "↩ 回摊位";
  link.style.cssText = "position:fixed;z-index:2147483646;right:6px;top:32%;writing-mode:vertical-rl;font:600 13px/1.2 sans-serif;letter-spacing:2px;padding:10px 7px;border-radius:15px;background:#261638da;color:white;border:1px solid #fff8;text-decoration:none;touch-action:manipulation";
  document.body.append(link);
})();
