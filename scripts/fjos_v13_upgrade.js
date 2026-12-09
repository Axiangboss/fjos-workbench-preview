(function (root) {
  "use strict";

  var ACTIVE = ["active", "on", "is-active", "current", "selected", "sel", "is-on", "is-selected", "cur"];
  var SYNC_LABELS = {
    formal_r00: "正式 R00",
    phone_inbox_notesync: "笔记同步助手收件箱",
    transfer_inbox: "中转收件箱",
    process_zone: "处理区"
  };
  var DEDUPE_SLOTS = [
    ["original", "原始段子"],
    ["adapt", "改编"],
    ["video", "已生成视频"]
  ];

  var STYLE = [
    ".fjos-force-hide{display:none !important}",
    ".fjos-force-show{display:block !important}",
    "#fjos-home-materials,[data-fjos-panel='materials'],[data-fjos-panel='materials']{box-sizing:border-box}",
    "#fjos-home-materials,[data-fjos-panel='materials']{color:#182230;font:14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif}",
    "[data-fjos-panel='materials']{padding:8px 2px 32px}",
    "#fjos-home-materials .fjos-card,[data-fjos-panel='materials'] .fjos-card{background:#fff;border:1px solid #e8edf3;border-radius:13px;padding:16px 18px;margin:0 0 14px;box-shadow:0 8px 24px rgba(25,42,66,.055)}",
    "#fjos-home-materials h2,[data-fjos-panel='materials'] h2,#fjos-home-materials h3,[data-fjos-panel='materials'] h3{margin:0 0 8px;font-size:14px}",
    "[data-fjos-panel='materials'] h2.fjos-title{font-size:25px;letter-spacing:-.4px;margin:0 0 4px}",
    ".fjos-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}",
    "#fjos-home-materials .fjos-kpi{background:#f5f7fa;border-radius:10px;padding:8px 10px}",
    "#fjos-home-materials .fjos-kpi b{display:block;font-size:20px;font-weight:650}",
    "#fjos-home-materials .fjos-kpi span{color:#748094;font-size:12px}",
    ".fjos-muted{color:#748094;font-size:12px;margin:0 0 8px}",
    ".fjos-warn{color:#a66a18}",
    ".fjos-row{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #eef2f6}",
    ".fjos-row b{font-weight:650;text-align:right}",
    ".fjos-list{margin:0;padding-left:18px}",
    ".fjos-banner{background:#fff7e9;border:1px solid #f6e4c5;color:#8a5a16;border-radius:8px;padding:8px 10px;margin:0 0 12px}",
    "[data-fjos-panel='materials'] .fjos-top{display:flex;justify-content:space-between;gap:12px;align-items:center;margin:0 0 14px}",
    "[data-fjos-panel='materials'] .fjos-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-end;margin:0 0 12px}",
    "[data-fjos-panel='materials'] .fjos-pill{border-radius:20px;padding:6px 10px;font-size:11px;white-space:nowrap}",
    "[data-fjos-panel='materials'] .fjos-pill-ok{background:#f2fbf7;color:#27836f;border:1px solid #dcebe6}",
    "[data-fjos-panel='materials'] .fjos-pill-bad{background:#fff6e9;color:#9a6230;border:1px solid #f3e0c4}",
    "[data-fjos-panel='materials'] .fjos-actions{display:flex;gap:8px;flex-wrap:wrap}",
    "[data-fjos-panel='materials'] .fjos-btn,#fjos-home-materials .fjos-textbtn{border:1px solid #dfe5ed;background:#fff;color:#3c4a5d;border-radius:8px;padding:8px 12px;font:inherit;font-size:12px;cursor:pointer}",
    "[data-fjos-panel='materials'] .fjos-btn-primary{background:#3478f6;border-color:#3478f6;color:#fff}",
    "[data-fjos-panel='materials'] .fjos-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px}",
    "[data-fjos-panel='materials'] button.fjos-kpi{display:block;width:100%;text-align:left;background:#fff;border:1px solid #e8edf3;border-radius:13px;padding:16px;box-shadow:0 8px 24px rgba(25,42,66,.055);cursor:pointer;font:inherit;color:inherit}",
    "[data-fjos-panel='materials'] button.fjos-kpi-stale{background:#fffaf3;border-color:#f3e0c4}",
    "[data-fjos-panel='materials'] .fjos-kpihead{display:flex;justify-content:space-between;align-items:center;color:#6f7d90;font-size:12px;gap:8px}",
    "[data-fjos-panel='materials'] .fjos-kicon{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#edf4ff}",
    "[data-fjos-panel='materials'] .fjos-num{display:block;font-size:28px;font-weight:700;letter-spacing:-.6px;margin:8px 0 2px}",
    "[data-fjos-panel='materials'] .fjos-sub{display:block;color:#8a96a7;font-size:11px}",
    "[data-fjos-panel='materials'] .fjos-split{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(260px,.86fr);gap:14px}",
    "[data-fjos-panel='materials'] .fjos-panelhead{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin:0 0 10px}",
    "[data-fjos-panel='materials'] .fjos-table{width:100%;border-collapse:collapse}",
    "[data-fjos-panel='materials'] .fjos-table th{text-align:left;color:#8b97a7;font-size:10px;font-weight:500;padding:8px;border-bottom:1px solid #e8edf3}",
    "[data-fjos-panel='materials'] .fjos-table td{padding:10px 8px;border-bottom:1px solid #f0f3f7;font-size:12px;vertical-align:middle}",
    "[data-fjos-panel='materials'] tr[data-fjos-cat]{cursor:pointer}",
    "[data-fjos-panel='materials'] tr.fjos-cat-on{background:#f4f8ff}",
    "[data-fjos-panel='materials'] .fjos-bar{height:5px;width:88px;background:#edf1f6;border-radius:10px;overflow:hidden;display:inline-block;vertical-align:middle;margin-right:6px}",
    "[data-fjos-panel='materials'] .fjos-bar i{display:block;height:100%;background:#79a7f5}",
    "[data-fjos-panel='materials'] .fjos-tag{font-size:10px;padding:3px 7px;border-radius:5px;background:#fff6e9;color:#9a6230}",
    "[data-fjos-panel='materials'] .fjos-tag-ok{background:#eef8f3;color:#217a62}",
    "[data-fjos-panel='materials'] .fjos-pipeline{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}",
    "[data-fjos-panel='materials'] .fjos-stage{background:#f8fafc;border:1px solid #edf1f5;border-radius:9px;padding:12px}",
    "[data-fjos-panel='materials'] .fjos-stage-stale{background:#fffaf3;border-color:#f3e0c4}",
    "[data-fjos-panel='materials'] .fjos-stage b{display:block;font-size:21px;margin:4px 0}",
    "[data-fjos-panel='materials'] .fjos-stage small{color:#8793a3;font-size:10px}",
    "[data-fjos-panel='materials'] .fjos-file b{display:block;font-size:12px;margin:0 0 2px;word-break:break-all}",
    "[data-fjos-panel='materials'] .fjos-file small{color:#929eae}",
    "[data-fjos-panel='materials'] details > summary{cursor:pointer;font-weight:650}",
    "[data-fjos-panel='materials'] [hidden]{display:none !important}",
    ".fjos-footnote{font-size:10px;color:#9aa5b3;text-align:right;margin:8px 0 0}",
    "@media(max-width:900px){[data-fjos-panel='materials'] .fjos-kpi-grid,[data-fjos-panel='materials'] .fjos-pipeline{grid-template-columns:repeat(2,minmax(0,1fr))}[data-fjos-panel='materials'] .fjos-split,[data-fjos-panel='materials'] .fjos-head,[data-fjos-panel='materials'] .fjos-top{display:block}[data-fjos-panel='materials'] h2.fjos-title{font-size:22px}}"
  ].join("\n");

  function el(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function displayCount(value) {
    if (value === null || value === undefined || value === "") return "无法确认";
    return String(value);
  }

  function listOf(value) {
    return Object.prototype.toString.call(value) === "[object Array]" ? value : [];
  }

  function mapOf(value) {
    return value && typeof value === "object" ? value : {};
  }

  function versionToken(materials) {
    return String((materials && materials.version_label) || "V1.4").split(" ")[0];
  }

  function isStale(entry) {
    entry = entry || {};
    return entry.status !== "ok" || entry.freshness !== "fresh";
  }

  function freshnessLabel(entry) {
    entry = entry || {};
    if (entry.status === "offline" || entry.freshness === "stale") return "离线/过期";
    if (entry.status === "ok" && entry.freshness === "fresh") return "新鲜";
    if (!entry.status && !entry.freshness) return "无法确认";
    return displayCount(entry.status);
  }

  function whenText(entry) {
    entry = entry || {};
    return entry.last_success ? String(entry.last_success) : "无上次成功时间";
  }

  function healthSummary(health) {
    var keys = Object.keys(mapOf(health));
    var bad = 0;
    keys.forEach(function (key) {
      if (isStale(health[key])) bad += 1;
    });
    if (!keys.length) return "无同步健康数据";
    if (!bad) return "已复核 · 新鲜";
    return "非实时 · " + bad + " 项离线或过期";
  }

  function transferBadge(materials) {
    var health = mapOf(materials.sync_health).transfer_inbox || {};
    var record = mapOf(materials["transfer_inbox_旁证"]);
    var badge = isStale(health) ? "旁证/过期" : "已复核";
    if (String(record.status || "").indexOf("旁证") !== -1 && badge.indexOf("旁证") === -1) badge = "旁证 · " + badge;
    return badge;
  }

  function shareOf(cat, categories) {
    var total = 0;
    categories.forEach(function (item) { total += Number(item.file_count) || 0; });
    if (!total) return { text: "无法确认", width: 0 };
    var width = Math.round(((Number(cat.file_count) || 0) / total) * 100);
    return { text: width + "%", width: width };
  }

  function extText(phone) {
    var parts = [];
    Object.keys(mapOf(phone.by_ext)).forEach(function (key) {
      parts.push(key + " " + displayCount(phone.by_ext[key]));
    });
    return parts.join(" · ") || "扩展名未提供";
  }

  function cardsIn(formal, categoryId) {
    return listOf(formal.cards).filter(function (card) { return card && card.category === categoryId; });
  }

  function readSlot(link, key, label) {
    if (!link) return "未知";
    var aliases = [key, label];
    for (var i = 0; i < aliases.length; i++) {
      var value = link[aliases[i]];
      if (value === 0) return "0";
      if (value === null || value === undefined || value === "" || value === "UNKNOWN" || value === "未知") continue;
      return String(value);
    }
    return "未知";
  }

  function viewKey(node) {
    if (!node || !node.getAttribute) return null;
    var attrs = ["data-view", "data-nav", "data-page", "data-id", "data-target"];
    for (var i = 0; i < attrs.length; i++) {
      var value = node.getAttribute(attrs[i]);
      if (value) return value;
    }
    var onclick = node.getAttribute("onclick") || "";
    var quoted = onclick.match(/['"]([A-Za-z][A-Za-z0-9_-]{2,})['"]/);
    if (quoted) return quoted[1];
    var href = node.getAttribute("href") || "";
    if (href.charAt(0) === "#" && href.length > 3) return href.slice(1);
    var aria = node.getAttribute("aria-controls") || "";
    var ariaKey = aria.match(/(?:view|panel|page)-([A-Za-z][A-Za-z0-9_-]{2,})/);
    if (ariaKey) return ariaKey[1];
    return null;
  }

  function findControl(doc, pattern) {
    var nodes = doc.querySelectorAll("button, a, [role='button'], [data-view], [data-nav], li");
    var best = null;
    var bestLen = 80;
    for (var i = 0; i < nodes.length; i++) {
      var tag = nodes[i].tagName;
      if (tag === "SECTION" || tag === "ARTICLE" || tag === "MAIN" || tag === "HEADER") continue;
      if (nodes[i].closest && nodes[i].closest("[data-fjos-panel], #fjos-home-materials, .fjos-injected-note")) continue;
      var text = (nodes[i].textContent || "").replace(/\s+/g, " ").trim();
      if (!pattern.test(text) || text.length >= bestLen) continue;
      best = nodes[i];
      bestLen = text.length;
    }
    return best;
  }

  function controlOf(node) {
    if (!node) return null;
    if (node.tagName === "LI") {
      var inner = node.querySelector("button, a, [role='button']");
      if (inner) return inner;
    }
    return node;
  }

  function shellOf(node) {
    if (!node) return null;
    var li = node.closest ? node.closest("li") : null;
    return li || node;
  }

  function findPanel(doc, button) {
    if (!button) return null;
    var key = viewKey(button);
    if (!key) return null;
    var selectors = [
      "#" + cssEscape(key),
      "#view-" + cssEscape(key),
      "#panel-" + cssEscape(key),
      "#page-" + cssEscape(key),
      "[data-view='" + key + "']",
      "[data-panel='" + key + "']",
      "[data-page='" + key + "']"
    ];
    var aria = button.getAttribute("aria-controls");
    if (aria) selectors.unshift("#" + cssEscape(aria));
    for (var i = 0; i < selectors.length; i++) {
      var nodes;
      try { nodes = doc.querySelectorAll(selectors[i]); } catch (err) { continue; }
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        if (node === button || button.contains(node) || node.contains(button)) continue;
        if (node.tagName === "BUTTON" || node.tagName === "A") continue;
        return node;
      }
    }
    return null;
  }

  function cssEscape(value) {
    if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(value);
    return String(value).replace(/[^A-Za-z0-9_-]/g, "\\$&");
  }

  function clearActive(node) {
    if (!node || !node.classList) return;
    ACTIVE.forEach(function (name) { node.classList.remove(name); });
    if (node.removeAttribute) node.removeAttribute("aria-current");
  }

  function clearActiveTree(node) {
    clearActive(node);
    if (!node.querySelectorAll) return;
    var nodes = node.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) clearActive(nodes[i]);
  }

  function setLabel(node, label) {
    var named = node.querySelector && node.querySelector(".navtext, .label");
    if (named) {
      named.textContent = label;
      var ico = node.querySelector(".ico");
      if (ico) ico.textContent = "✦";
      return;
    }
    for (var i = 0; i < node.childNodes.length; i++) {
      var child = node.childNodes[i];
      if (child.nodeType === 3 && child.textContent.trim()) {
        child.textContent = label;
        return;
      }
    }
    var spans = node.querySelectorAll ? node.querySelectorAll("span") : [];
    if (spans.length >= 1) {
      spans[spans.length - 1].textContent = label;
      return;
    }
    node.textContent = label;
  }

  function replaceKey(node, oldKey, newKey) {
    if (!oldKey || !node.getAttribute) return;
    ["data-view", "data-nav", "data-page", "data-id", "data-target"].forEach(function (attr) {
      if (node.getAttribute(attr) === oldKey) node.setAttribute(attr, newKey);
    });
    var aria = node.getAttribute("aria-controls");
    if (aria && aria.indexOf(oldKey) !== -1) node.setAttribute("aria-controls", aria.split(oldKey).join(newKey));
    var href = node.getAttribute("href");
    if (href && href.indexOf(oldKey) !== -1) node.setAttribute("href", href.split(oldKey).join(newKey));
    var onclick = node.getAttribute("onclick");
    if (onclick) {
      var re = new RegExp("(['\"])" + oldKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\1", "g");
      node.setAttribute("onclick", onclick.replace(re, "$1" + newKey + "$1"));
    }
  }

  function retarget(node, oldKey, newKey) {
    if (!oldKey) {
      node.setAttribute("data-view", newKey);
      return;
    }
    replaceKey(node, oldKey, newKey);
    if (!node.getAttribute("data-view")) node.setAttribute("data-view", newKey);
  }

  function retargetTree(node, oldKey, newKey) {
    retarget(node, oldKey, newKey);
    if (!oldKey || !node.querySelectorAll) return;
    var nodes = node.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) replaceKey(nodes[i], oldKey, newKey);
  }

  function replaceExact(doc, from, to) {
    if (doc.title && doc.title.indexOf(from) !== -1) doc.title = doc.title.split(from).join(to);
    var rootNode = doc.body || doc.documentElement;
    var walker = doc.createTreeWalker(rootNode, 4);
    var texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(function (textNode) {
      var parent = textNode.parentElement;
      if (!parent || parent.tagName === "SCRIPT" || parent.tagName === "STYLE") return;
      if (textNode.textContent.indexOf(from) !== -1) textNode.textContent = textNode.textContent.split(from).join(to);
    });
  }

  function navRootOf(node) {
    if (!node) return null;
    var aside = node.closest ? node.closest("aside") : null;
    if (aside) return aside;
    var top = node.closest ? node.closest("nav") : null;
    if (top && top.parentElement && top.parentElement.querySelectorAll("nav").length > 1) return top.parentElement;
    return (top || node).parentNode;
  }

  function stampNav(doc, root) {
    if (!root || !root.querySelectorAll) return;
    var nodes = root.querySelectorAll("button, a, [role='button']");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.closest && node.closest("[data-fjos-panel], #fjos-home-materials")) continue;
      node.setAttribute("data-fjos-nav-item", "1");
      var panel = findPanel(doc, node);
      if (!panel) continue;
      if (!panel.id) panel.id = "fjos-host-view-" + i;
      node.setAttribute("data-fjos-panel-id", panel.id);
      var li = node.closest ? node.closest("li") : null;
      if (li && root.contains(li)) {
        li.setAttribute("data-fjos-nav-item", "1");
        li.setAttribute("data-fjos-panel-id", panel.id);
      }
    }
  }

  function kpi(doc, label, value) {
    var box = el(doc, "div", "fjos-kpi");
    box.appendChild(el(doc, "b", null, value));
    box.appendChild(el(doc, "span", null, label));
    return box;
  }

  function actionButton(doc, label, attr, value, primary) {
    var button = el(doc, "button", primary ? "fjos-btn fjos-btn-primary" : "fjos-btn", label);
    button.setAttribute("type", "button");
    button.setAttribute(attr, value);
    return button;
  }

  function richKpi(doc, title, value, sub, jump, stale) {
    var button = el(doc, "button", "fjos-kpi" + (stale ? " fjos-kpi-stale" : ""));
    button.setAttribute("type", "button");
    if (jump) button.setAttribute("data-fjos-jump", jump);
    var head = el(doc, "span", "fjos-kpihead");
    head.appendChild(el(doc, "span", null, title));
    head.appendChild(el(doc, "span", "fjos-kicon", stale ? "!" : "▸"));
    button.appendChild(head);
    button.appendChild(el(doc, "span", "fjos-num", value));
    button.appendChild(el(doc, "span", "fjos-sub", sub));
    return button;
  }

  function homeCard(doc, materials) {
    var formal = mapOf(materials.formal_r00);
    var phone = mapOf(materials.phone_inbox);
    var transfer = mapOf(materials["transfer_inbox_旁证"]);
    var counts = mapOf(materials.counts);
    var card = el(doc, "section", "fjos-card");
    card.id = "fjos-home-materials";
    card.appendChild(el(doc, "h3", null, materials.nav_label || "素材运营中心"));
    card.appendChild(el(doc, "p", "fjos-muted", (materials.version_label || "") + " · 数据 " + (materials.snapshot_time || "无快照时间") + " " + (materials.timezone || "")));
    var grid = el(doc, "div", "fjos-kpis");
    grid.appendChild(kpi(doc, "正式卡片", displayCount(formal.card_count)));
    grid.appendChild(kpi(doc, "分类", displayCount(formal.category_count)));
    grid.appendChild(kpi(doc, "收件箱文件", displayCount(phone.file_total)));
    grid.appendChild(kpi(doc, "中转赋号·旁证", displayCount(transfer.production_assigned)));
    card.appendChild(grid);
    card.appendChild(el(doc, "p", "fjos-warn", healthSummary(materials.sync_health) + " · 待处理实读 " + displayCount(counts.pending_process_live) + " · 管家整理 " + displayCount(counts.butler_organized)));
    var open = el(doc, "button", "fjos-textbtn", "打开素材运营中心");
    open.setAttribute("type", "button");
    open.setAttribute("data-fjos-open-materials", "1");
    card.appendChild(open);
    return card;
  }

  function categoryTable(doc, formal) {
    var categories = listOf(formal.categories);
    var wrap = el(doc, "div", "fjos-card");
    wrap.id = "fjos-cat-panel";
    var head = el(doc, "div", "fjos-panelhead");
    head.appendChild(el(doc, "h3", null, "正式 R00 灵感库 · 分类统计"));
    head.appendChild(el(doc, "span", "fjos-muted", "点击分类查看正式卡片"));
    wrap.appendChild(head);
    if (!categories.length) {
      wrap.appendChild(el(doc, "p", null, "快照没有正式分类。"));
      return wrap;
    }
    var table = el(doc, "table", "fjos-table");
    var thead = el(doc, "thead");
    var headRow = el(doc, "tr");
    ["分类名称", "内容数量", "占比", "最近更新"].forEach(function (label) {
      headRow.appendChild(el(doc, "th", null, label));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = el(doc, "tbody");
    categories.forEach(function (cat) {
      var ids = cardsIn(formal, cat.id).map(function (card) { return card.id; }).filter(Boolean);
      var share = shareOf(cat, categories);
      var row = el(doc, "tr");
      row.setAttribute("data-fjos-cat", cat.id || cat.label || "");
      row.setAttribute("data-fjos-cards", ids.join(","));
      row.setAttribute("data-fjos-latest", cat.latest_file || "");
      row.setAttribute("data-fjos-mtime", cat.latest_mtime || "");
      row.tabIndex = 0;
      row.appendChild(el(doc, "td", null, cat.label || cat.id || "未命名分类"));
      row.appendChild(el(doc, "td", null, displayCount(cat.file_count)));
      var shareCell = el(doc, "td");
      var bar = el(doc, "span", "fjos-bar");
      var fill = el(doc, "i");
      fill.style.width = share.width + "%";
      bar.appendChild(fill);
      shareCell.appendChild(bar);
      shareCell.appendChild(doc.createTextNode(share.text));
      row.appendChild(shareCell);
      row.appendChild(el(doc, "td", null, cat.latest_mtime || "无"));
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    var indexSelf = mapOf(formal.index_self);
    wrap.appendChild(el(doc, "p", "fjos-muted", "索引条目 " + displayCount(formal.index_entries) + " · 待消化 " + displayCount(indexSelf.pending_digest) + " · 已消化待用 " + displayCount(indexSelf.digested_ready) + " · 已取用 " + displayCount(indexSelf.taken) + " · 根目录文件 " + displayCount(formal.root_files) + "（快照未附文件名，不编造）"));
    var detail = el(doc, "div");
    detail.id = "fjos-cat-detail";
    var hint = el(doc, "p", "fjos-muted", "点击分类名称查看该分类的正式卡片编号。");
    hint.id = "fjos-cat-hint";
    detail.appendChild(hint);
    categories.forEach(function (cat) {
      var ids = cardsIn(formal, cat.id);
      var block = el(doc, "div");
      block.setAttribute("data-fjos-list", cat.id || "");
      block.hidden = true;
      block.appendChild(el(doc, "p", null, (cat.label || cat.id || "未命名分类") + " · 正式卡片 " + ids.length + " 条"));
      if (cat.latest_file || cat.latest_mtime) {
        block.appendChild(el(doc, "p", "fjos-muted", "最近文件 " + (cat.latest_file || "无") + " · " + (cat.latest_mtime || "无时间")));
      }
      if (!ids.length) block.appendChild(el(doc, "p", null, "该分类在快照中没有卡片编号。"));
      var ul = el(doc, "ul", "fjos-list");
      ids.forEach(function (card) { ul.appendChild(el(doc, "li", null, card.id || "未知编号")); });
      block.appendChild(ul);
      detail.appendChild(block);
    });
    wrap.appendChild(detail);
    return wrap;
  }

  function inboxCard(doc, materials) {
    var phone = mapOf(materials.phone_inbox);
    var health = mapOf(mapOf(materials.sync_health).phone_inbox_notesync);
    var card = el(doc, "details", "fjos-card");
    card.id = "fjos-inbox";
    var summary = el(doc, "summary", null, (phone.label || "手机素材收件箱") + " · " + displayCount(phone.file_total) + " 个文件");
    card.appendChild(summary);
    card.appendChild(el(doc, "p", "fjos-warn", phone.note || health.note || "原始写入位，不得计为已整理或已入库中转。"));
    card.appendChild(el(doc, "p", null, "文件夹 " + displayCount(phone.folder_total) + " · 扩展名 " + extText(phone)));
    card.appendChild(el(doc, "p", "fjos-muted", "同步 " + freshnessLabel(health) + " · 上次成功 " + whenText(health) + " · 来源 " + (health.source || "未注明")));
    var file = el(doc, "div", "fjos-file");
    file.appendChild(el(doc, "b", null, phone.latest_name || "快照未提供最新文件名"));
    file.appendChild(el(doc, "small", null, "最新时间 " + (phone.latest_mtime || "无") + " · 原始写入 · 不得计已整理"));
    card.appendChild(file);
    card.appendChild(el(doc, "p", "fjos-muted", "快照只含汇总和最新一条文件名，其余标题不编造，也不把这些文件计为已整理。"));
    return card;
  }

  function pipelineCard(doc, materials) {
    var formal = mapOf(materials.formal_r00);
    var phone = mapOf(materials.phone_inbox);
    var transfer = mapOf(materials["transfer_inbox_旁证"]);
    var counts = mapOf(materials.counts);
    var card = el(doc, "div", "fjos-card");
    var head = el(doc, "div", "fjos-panelhead");
    head.appendChild(el(doc, "h3", null, "素材流转状态"));
    head.appendChild(el(doc, "span", "fjos-muted", "各口径分开，空值写无法确认"));
    card.appendChild(head);
    var grid = el(doc, "div", "fjos-pipeline");
    [
      ["收件箱原始文件", displayCount(phone.file_total), "不得计已整理", false],
      ["中转赋号", displayCount(transfer.production_assigned), transferBadge(materials), true],
      ["待处理实读", displayCount(counts.pending_process_live), "处理区不可达则为无法确认", counts.pending_process_live == null],
      ["正式 R00 卡片", displayCount(formal.card_count), "分类 " + displayCount(formal.category_count), false]
    ].forEach(function (item) {
      var stage = el(doc, "div", "fjos-stage" + (item[3] ? " fjos-stage-stale" : ""));
      stage.appendChild(el(doc, "span", null, item[0]));
      stage.appendChild(el(doc, "b", null, item[1]));
      stage.appendChild(el(doc, "small", null, item[2]));
      grid.appendChild(stage);
    });
    card.appendChild(grid);
    card.appendChild(el(doc, "p", "fjos-muted", "当日新增实读 " + displayCount(counts.today_new_r00_in_live) + " · 管家整理 " + displayCount(counts.butler_organized) + " · 待复核旁证 " + displayCount(counts.need_review_旁证)));
    return card;
  }

  function dedupeCard(doc, materials) {
    var dedupe = mapOf(materials.dedupe);
    var links = listOf(dedupe.links);
    var card = el(doc, "div", "fjos-card");
    card.id = "fjos-dedupe";
    card.appendChild(el(doc, "h3", null, "排重关联"));
    card.appendChild(el(doc, "p", null, dedupe.status || "正式关联表未齐"));
    card.appendChild(el(doc, "p", "fjos-muted", dedupe.note || "未知则标未知，禁止编造。"));
    var rows = links.length ? links : [{}];
    rows.forEach(function (link, index) {
      if (links.length) card.appendChild(el(doc, "p", "fjos-muted", "关联 " + (index + 1)));
      DEDUPE_SLOTS.forEach(function (slot) {
        var row = el(doc, "div", "fjos-row");
        row.appendChild(el(doc, "span", null, slot[1]));
        row.appendChild(el(doc, "b", null, readSlot(links.length ? link : null, slot[0], slot[1])));
        card.appendChild(row);
      });
    });
    return card;
  }

  function syncCard(doc, materials) {
    var health = mapOf(materials.sync_health);
    var transfer = mapOf(materials["transfer_inbox_旁证"]);
    var card = el(doc, "div", "fjos-card");
    card.id = "fjos-transfer";
    var head = el(doc, "div", "fjos-panelhead");
    head.appendChild(el(doc, "h3", null, "数据源与同步健康"));
    head.appendChild(el(doc, "span", "fjos-muted", healthSummary(health)));
    card.appendChild(head);
    Object.keys(health).forEach(function (key) {
      var entry = health[key] || {};
      var row = el(doc, "div", "fjos-row");
      row.appendChild(el(doc, "span", null, SYNC_LABELS[key] || key));
      var badge = el(doc, "b", null, freshnessLabel(entry));
      if (isStale(entry)) badge.className = "fjos-warn";
      row.appendChild(badge);
      card.appendChild(row);
      card.appendChild(el(doc, "p", "fjos-muted", "上次成功 " + whenText(entry) + " · 来源 " + (entry.source || "未注明") + (entry.reason ? " · " + entry.reason : "") + (entry.note ? " · " + entry.note : "")));
    });
    card.appendChild(el(doc, "h3", null, "中转赋号（" + transferBadge(materials) + "）"));
    card.appendChild(el(doc, "p", "fjos-warn", transfer.note || "共享盘不可达时只作旁证，不可伪装实时。"));
    [
      ["状态", transfer.status || "无法确认"],
      ["旁证时间", transfer.evidence_time || "无"],
      ["已赋号", displayCount(transfer.production_assigned)],
      ["编号范围", transfer.production_ids || "未提供"],
      ["待复核", displayCount(transfer.need_review)],
      ["跳过索引", displayCount(transfer.skip_index)],
      ["已复制索引", displayCount(transfer.copied_index)],
      ["匹配", displayCount(transfer.match)]
    ].forEach(function (pair) {
      var row = el(doc, "div", "fjos-row");
      row.appendChild(el(doc, "span", null, pair[0]));
      row.appendChild(el(doc, "b", null, String(pair[1])));
      card.appendChild(row);
    });
    return card;
  }

  function attentionCard(doc, materials) {
    var card = el(doc, "div", "fjos-card");
    card.appendChild(el(doc, "h3", null, "需要关注"));
    var blockers = listOf(materials.blockers);
    if (!blockers.length) card.appendChild(el(doc, "p", null, "无"));
    blockers.forEach(function (blocker) {
      var box = el(doc, "div");
      box.appendChild(el(doc, "p", "fjos-warn", blocker.summary || "未命名阻塞"));
      if (blocker.note) box.appendChild(el(doc, "p", null, blocker.note));
      card.appendChild(box);
    });
    var locks = mapOf(materials.locks);
    card.appendChild(el(doc, "h3", null, locks.summary || "三锁无法确认"));
    var lockList = el(doc, "ul", "fjos-list");
    listOf(locks.items).forEach(function (item) {
      var line = (item.name || "未命名锁") + "：" + (item.state || "无法确认");
      if (item.note) line += "（" + item.note + "）";
      lockList.appendChild(el(doc, "li", null, line));
    });
    card.appendChild(lockList);
    card.appendChild(el(doc, "h3", null, "需要人工"));
    card.appendChild(el(doc, "p", "fjos-muted", "只读列出。此预览不能批准、不能派单、不能开三锁。"));
    var humanList = el(doc, "ul", "fjos-list");
    listOf(materials.need_human).forEach(function (item) { humanList.appendChild(el(doc, "li", null, item)); });
    if (!listOf(materials.need_human).length) card.appendChild(el(doc, "p", null, "无"));
    card.appendChild(humanList);
    var paths = listOf(materials.paths_desensitized || materials.paths);
    if (paths.length) card.appendChild(el(doc, "p", "fjos-muted", "路径只用逻辑名：" + paths.join("、")));
    return card;
  }

  function materialsPanel(doc, materials, panelId) {
    var formal = mapOf(materials.formal_r00);
    var phone = mapOf(materials.phone_inbox);
    var transfer = mapOf(materials["transfer_inbox_旁证"]);
    var categories = listOf(formal.categories);
    var catLine = categories.map(function (cat) {
      return (cat.label || cat.id || "未命名") + "×" + displayCount(cat.file_count);
    }).join(" · ");
    var formalHealth = mapOf(mapOf(materials.sync_health).formal_r00);
    var transferHealth = mapOf(mapOf(materials.sync_health).transfer_inbox);
    var panel = el(doc, "section");
    panel.id = panelId;
    panel.setAttribute("data-fjos-panel", "materials");
    panel.setAttribute("data-view", materials.view_id || "materials");

    var top = el(doc, "div", "fjos-top");
    top.appendChild(el(doc, "p", "fjos-muted", "工作台 / 内容资产 / " + (materials.nav_label || "素材运营中心")));
    var summary = healthSummary(materials.sync_health);
    top.appendChild(el(doc, "p", summary.indexOf("非实时") === -1 && summary.indexOf("无同步") === -1 ? "fjos-pill fjos-pill-ok" : "fjos-pill fjos-pill-bad", summary));
    panel.appendChild(top);

    var head = el(doc, "div", "fjos-head");
    var titles = el(doc, "div");
    titles.appendChild(el(doc, "h2", "fjos-title", materials.nav_label || "素材运营中心"));
    titles.appendChild(el(doc, "p", "fjos-muted", "手机收集 → 拆解识别 → 排重关联 → 分类入库 → 改编生产。"));
    head.appendChild(titles);
    var actions = el(doc, "div", "fjos-actions");
    actions.appendChild(actionButton(doc, "查看 R00 灵感库", "data-fjos-jump", "fjos-cat-panel", false));
    actions.appendChild(actionButton(doc, "刷新数据", "data-fjos-refresh", "1", true));
    head.appendChild(actions);
    panel.appendChild(head);

    panel.appendChild(el(doc, "p", "fjos-banner", materials.preview_banner || "非正式看板。"));
    panel.appendChild(el(doc, "p", "fjos-muted", (materials.version_label || "") + " · 版式对照素材运营中心设计稿。下面的数量全部来自快照 " + (materials.snapshot_id || "") + "，不用设计稿里的示意数字。页面更新 " + (materials.page_updated || "") + " · 数据 " + (materials.snapshot_time || "") + " " + (materials.timezone || "")));
    var refresh = el(doc, "p", "fjos-warn", "此预览不能重新拉取，也不能写正式库。正式 R00 上次成功 " + whenText(formalHealth) + "。中转收件箱 " + freshnessLabel(transferHealth) + "，上次成功 " + whenText(transferHealth) + "，赋号只作" + transferBadge(materials) + "。");
    refresh.id = "fjos-refresh-note";
    refresh.hidden = true;
    panel.appendChild(refresh);

    var grid = el(doc, "div", "fjos-kpi-grid");
    grid.appendChild(richKpi(doc, "手机素材收件箱", displayCount(phone.file_total), extText(phone) + " · 不得计已整理", "fjos-inbox", false));
    grid.appendChild(richKpi(doc, "正式 R00 卡片", displayCount(formal.card_count), "全库文件 " + displayCount(formal.file_total) + " · 索引 " + displayCount(formal.index_entries), "fjos-cat-panel", false));
    grid.appendChild(richKpi(doc, "正式分类", displayCount(formal.category_count), catLine || "快照没有分类", "fjos-cat-panel", false));
    grid.appendChild(richKpi(doc, "中转赋号", displayCount(transfer.production_assigned), transferBadge(materials) + " · 待复核 " + displayCount(transfer.need_review), "fjos-transfer", true));
    panel.appendChild(grid);

    var split = el(doc, "div", "fjos-split");
    split.appendChild(categoryTable(doc, formal));
    var inboxWrap = el(doc, "div");
    var inboxHead = el(doc, "div", "fjos-panelhead");
    inboxHead.appendChild(el(doc, "h3", null, "手机素材收件箱"));
    inboxHead.appendChild(el(doc, "span", "fjos-muted", "点击展开原始写入位"));
    inboxWrap.appendChild(inboxHead);
    inboxWrap.appendChild(inboxCard(doc, materials));
    split.appendChild(inboxWrap);
    panel.appendChild(split);
    panel.appendChild(pipelineCard(doc, materials));

    var bottom = el(doc, "div", "fjos-split");
    bottom.appendChild(dedupeCard(doc, materials));
    bottom.appendChild(syncCard(doc, materials));
    panel.appendChild(bottom);
    panel.appendChild(attentionCard(doc, materials));
    if (listOf(materials.items).length) {
      var extra = el(doc, "div", "fjos-card");
      extra.appendChild(el(doc, "h3", null, "快照附带条目"));
      var extraList = el(doc, "ul", "fjos-list");
      listOf(materials.items).forEach(function (item) {
        extraList.appendChild(el(doc, "li", null, typeof item === "string" ? item : JSON.stringify(item)));
      });
      extra.appendChild(extraList);
      panel.appendChild(extra);
    }
    panel.appendChild(el(doc, "p", "fjos-footnote", "快照 " + (materials.snapshot_id || "") + " · 数据 " + (materials.snapshot_time || "") + " · 页面更新 " + (materials.page_updated || "") + " · " + (materials.timezone || "") + " · 非正式看板"));
    return panel;
  }

  function noteCard(doc, title, lines) {
    var card = el(doc, "section", "fjos-card fjos-injected-note");
    card.appendChild(el(doc, "h3", null, title));
    lines.forEach(function (line) { card.appendChild(el(doc, "p", null, line)); });
    return card;
  }

  function bootSource() {
    return [
      "(function(){",
      "var CLASSES=['active','on','is-active','current','selected','sel','is-on','is-selected','cur'];",
      "var nav=document.getElementById('fjos-nav-materials');",
      "var panel=document.querySelector('[data-fjos-panel=\"materials\"]');",
      "if(!nav||!panel)return;",
      "var hit=document.querySelector('[data-fjos-nav-hit]')||nav;",
      "var template=panel.outerHTML;",
      "function live(){return document.querySelector('[data-fjos-panel=\"materials\"]');}",
      "function ensure(){var node=live();if(node)return node;var wrap=document.createElement('div');wrap.innerHTML=template;node=wrap.firstElementChild;(document.querySelector('main')||document.body).appendChild(node);return node;}",
      "function isView(el){if(!el||el.nodeType!==1)return false;if(el.getAttribute('data-fjos-panel'))return true;if(el.classList.contains('page')||el.classList.contains('view'))return true;if(el.hasAttribute('data-view')||el.hasAttribute('data-panel')||el.hasAttribute('data-page'))return true;var id=el.id||'';return id.indexOf('view-')===0||id.indexOf('page-')===0;}",
      "function siblings(node){if(!node||!node.parentNode)return [];return Array.prototype.filter.call(node.parentNode.children,function(child){return child!==node&&isView(child);});}",
      "function scope(){var aside=hit.closest?hit.closest('aside'):null;if(aside)return aside;var top=hit.closest?hit.closest('nav'):null;if(top&&top.parentElement&&top.parentElement.querySelectorAll('nav').length>1)return top.parentElement;return top||hit.parentNode||document.body;}",
      "function controls(){var root=scope();if(!root||!root.querySelectorAll)return [];return Array.prototype.filter.call(root.querySelectorAll('[data-fjos-nav-item],button,a,[role=\"button\"],li'),function(node){if(node===root)return false;var current=live();if(current&&current.contains(node))return false;if(node.querySelectorAll&&node.querySelectorAll('button,a').length>1)return false;return true;});}",
      "function clear(node){if(!node||!node.classList)return;CLASSES.forEach(function(name){node.classList.remove(name);});if(node.removeAttribute&&node.hasAttribute('aria-current'))node.removeAttribute('aria-current');}",
      "function markNav(node){if(!node)return;var btn=(node.tagName==='BUTTON'||node.tagName==='A'||node.getAttribute('role')==='button')?node:(node.querySelector?node.querySelector('button,a,[role=\"button\"]'):null);var root=scope();var li=node.closest?node.closest('li'):null;if(btn){btn.classList.add('active','on');btn.setAttribute('aria-current','page');}else{node.classList.add('active','on');node.setAttribute('aria-current','page');}if(li&&root&&root.contains(li))li.classList.add('active','on');}",
      "function show(){var node=ensure();siblings(node).forEach(function(child){child.classList.add('fjos-force-hide');clear(child);});node.classList.remove('fjos-force-hide');node.classList.add('fjos-force-show','active','on');node.hidden=false;controls().forEach(clear);markNav(nav);}",
      "function panelIdOf(node){if(!node)return '';var id=node.getAttribute&&node.getAttribute('data-fjos-panel-id');if(id)return id;var inner=node.querySelector&&node.querySelector('[data-fjos-panel-id]');return inner?inner.getAttribute('data-fjos-panel-id'):'';}",
      "function hide(next){var node=live();if(!node)return;node.classList.remove('fjos-force-show','active','on');node.classList.add('fjos-force-hide');node.hidden=true;var destId=panelIdOf(next);var dest=destId&&document.getElementById(destId);siblings(node).forEach(function(child){child.classList.remove('fjos-force-hide');if(dest)clear(child);});if(dest&&dest!==node){dest.hidden=false;dest.classList.add('active','on');}controls().forEach(clear);if(next)markNav(next);}",
      "function openCat(id){var hint=document.getElementById('fjos-cat-hint');if(hint)hint.hidden=true;Array.prototype.forEach.call(document.querySelectorAll('[data-fjos-list]'),function(list){list.hidden=list.getAttribute('data-fjos-list')!==id;});Array.prototype.forEach.call(document.querySelectorAll('[data-fjos-cat]'),function(row){row.classList.toggle('fjos-cat-on',row.getAttribute('data-fjos-cat')===id);});}",
      "document.addEventListener('click',function(event){",
      "var t=event.target;if(!t||!t.closest)return;",
      "if(t.closest('[data-fjos-nav-hit],#fjos-nav-materials')){event.preventDefault();event.stopPropagation();show();return;}",
      "if(t.closest('[data-fjos-open-materials]')){event.preventDefault();event.stopPropagation();show();return;}",
      "var jump=t.closest('[data-fjos-jump]');",
      "if(jump){var box=document.getElementById(jump.getAttribute('data-fjos-jump'));if(box){event.preventDefault();if(box.tagName==='DETAILS')box.open=true;box.hidden=false;try{if(box.scrollIntoView)box.scrollIntoView({block:'nearest'});}catch(err){}}return;}",
      "if(t.closest('[data-fjos-refresh]')){event.preventDefault();var note=document.getElementById('fjos-refresh-note');if(note)note.hidden=false;return;}",
      "var cat=t.closest('[data-fjos-cat]');",
      "if(cat){event.preventDefault();event.stopPropagation();openCat(cat.getAttribute('data-fjos-cat'));return;}",
      "var target=t.closest('[data-fjos-nav-item],button,a,[role=\"button\"],[data-view],[data-nav],li');",
      "if(!target||target===nav||(nav.contains&&nav.contains(target))||target===hit||(hit.contains&&hit.contains(target)))return;",
      "var node=live();if(node&&node.contains(target))return;",
      "var root=scope();if(!(root&&root.contains(target)))return;",
      "if(target.querySelectorAll&&target.querySelectorAll('button,a').length>1)return;",
      "hide(target);",
      "},true);",
      "document.addEventListener('keydown',function(event){if(event.key!=='Enter'&&event.key!==' ')return;var cat=event.target&&event.target.closest&&event.target.closest('[data-fjos-cat]');if(!cat)return;event.preventDefault();openCat(cat.getAttribute('data-fjos-cat'));},true);",
      "})();"
    ].join("");
  }

  function upgrade(html, materials) {
    materials = materials || {};
    var doc = new DOMParser().parseFromString(html, "text/html");
    if (doc.querySelector("[data-fjos-panel='materials']")) {
      return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    }
    replaceExact(doc, "V1.2 脱敏预览", materials.version_label || "V1.4 脱敏预览（素材运营中心·真实统计增量）");
    replaceExact(doc, "工作首页 V1.2 闭环预览", "工作首页 " + versionToken(materials) + " 闭环预览");

    var style = el(doc, "style");
    style.id = "fjos-v13-style";
    style.textContent = STYLE;
    (doc.head || doc.documentElement).appendChild(style);

    var knowledgeFound = findControl(doc, /知识与资产/);
    var contentFound = findControl(doc, /内容生产/);
    var home = findControl(doc, /工作首页/);
    var inbox = findControl(doc, /待我处理/);
    var auto = findControl(doc, /自动化工作流/);
    var knowledge = controlOf(knowledgeFound);
    var content = controlOf(contentFound);
    var oldKey = viewKey(knowledge) || viewKey(knowledgeFound);
    var knowledgePanel = findPanel(doc, knowledge);
    var panelId = "fjos-view-materials";
    if (knowledgePanel && knowledgePanel.id && oldKey && knowledgePanel.id.indexOf(oldKey) !== -1) {
      panelId = knowledgePanel.id.split(oldKey).join("materials");
    }
    var viewId = materials.view_id || "materials";
    var label = materials.nav_label || "素材运营中心";
    var knowledgeItem = shellOf(knowledgeFound || knowledge);
    var contentItem = shellOf(contentFound || content);

    var button = knowledge ? knowledge.cloneNode(true) : el(doc, "button", null, label);
    button.id = "fjos-nav-materials";
    button.setAttribute("data-fjos-injected", "materials");
    button.setAttribute("data-fjos-nav-item", "1");
    if (button.tagName === "BUTTON") button.setAttribute("type", "button");
    setLabel(button, label);
    retargetTree(button, oldKey, viewId);
    clearActiveTree(button);

    var inserted = button;
    if (knowledgeItem && knowledgeItem !== knowledge && knowledgeItem.tagName === "LI") {
      var wrap = knowledgeItem.cloneNode(false);
      wrap.removeAttribute("id");
      clearActiveTree(wrap);
      retarget(wrap, oldKey, viewId);
      wrap.setAttribute("data-fjos-nav-hit", "1");
      wrap.setAttribute("data-fjos-nav-item", "1");
      wrap.appendChild(button);
      inserted = wrap;
    } else {
      button.setAttribute("data-fjos-nav-hit", "1");
    }

    if (knowledgeItem && knowledgeItem.parentNode) {
      var ref = null;
      if (contentItem && contentItem.parentNode === knowledgeItem.parentNode) ref = contentItem;
      else ref = knowledgeItem.nextSibling;
      knowledgeItem.parentNode.insertBefore(inserted, ref);
    } else {
      var navHost = doc.querySelector("nav, aside") || doc.body;
      navHost.appendChild(inserted);
    }

    var panel = materialsPanel(doc, materials, panelId);
    if (knowledgePanel) {
      panel.className = knowledgePanel.className;
      clearActive(panel);
    }
    panel.classList.add("fjos-force-hide");
    panel.hidden = true;
    if (knowledgePanel && knowledgePanel.parentNode) knowledgePanel.parentNode.insertBefore(panel, knowledgePanel.nextSibling);
    else (doc.querySelector("main") || doc.body).appendChild(panel);

    var card = homeCard(doc, materials);
    var homePanel = findPanel(doc, home);
    if (homePanel) {
      var heading = homePanel.querySelector("h1, h2");
      if (heading && heading.parentNode === homePanel) homePanel.insertBefore(card, heading.nextSibling);
      else homePanel.insertBefore(card, homePanel.firstChild);
    }

    var inboxPanel = findPanel(doc, inbox);
    if (inboxPanel) {
      var lines = listOf(materials.need_human).slice();
      if (!lines.length) lines.push("无");
      lines.push("只读。此预览不能真实派单。");
      inboxPanel.appendChild(noteCard(doc, "素材运营 · 待人工", lines));
    }

    var autoPanel = findPanel(doc, auto);
    if (autoPanel) {
      var proc = mapOf(mapOf(materials.sync_health).process_zone);
      autoPanel.appendChild(noteCard(doc, "素材夜间批次", [
        "处理区：" + freshnessLabel(proc),
        "上次成功：" + whenText(proc),
        (materials.locks && materials.locks.summary) || "三锁无法确认"
      ]));
    }

    stampNav(doc, navRootOf(button));
    var boot = el(doc, "script");
    boot.id = "fjos-v13-boot";
    boot.textContent = bootSource();
    (doc.body || doc.documentElement).appendChild(boot);
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  root.FJOS_UPGRADE_V13 = upgrade;
})(typeof globalThis !== "undefined" ? globalThis : this);
