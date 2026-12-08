(function (root) {
  "use strict";

  var STYLE = [
    ".fjos-force-hide{display:none !important}",
    ".fjos-force-show{display:block !important}",
    "#fjos-home-materials,#fjos-view-materials,[data-fjos-panel='materials']{box-sizing:border-box}",
    "#fjos-home-materials,#fjos-view-materials{color:var(--ink,#1C1F1A);font:14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif}",
    "#fjos-view-materials{padding:18px 20px 36px}",
    "#fjos-home-materials .fjos-card,#fjos-view-materials .fjos-card{background:var(--card,#fffdf8);border:1px solid var(--line,#E5E0D4);border-radius:12px;padding:12px 14px;margin:0 0 12px}",
    "#fjos-home-materials h2,#fjos-view-materials h2{margin:0 0 6px;font-size:18px}",
    "#fjos-home-materials h3,#fjos-view-materials h3{margin:0 0 8px;font-size:14px}",
    ".fjos-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}",
    ".fjos-kpi{background:var(--bg,#F7F4EE);border-radius:10px;padding:8px 10px}",
    ".fjos-kpi b{display:block;font-size:20px;font-weight:650}",
    ".fjos-kpi span{color:var(--mut,#6B7265);font-size:12px}",
    ".fjos-muted{color:var(--mut,#6B7265);font-size:12px;margin:0 0 8px}",
    ".fjos-warn{color:var(--red,#A65D4E)}",
    ".fjos-row{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid var(--line,#E5E0D4)}",
    ".fjos-row b{font-weight:600;text-align:right}",
    ".fjos-list{margin:0;padding-left:18px}",
    ".fjos-banner{background:#F3EBE3;border:1px solid var(--line,#E5E0D4);border-radius:10px;padding:8px 10px;margin:0 0 12px}"
  ].join("\n");

  function el(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function viewKey(node) {
    if (!node) return null;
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

  function setLabel(node, label) {
    var replaced = false;
    for (var i = 0; i < node.childNodes.length; i++) {
      var child = node.childNodes[i];
      if (child.nodeType === 3 && child.textContent.trim()) {
        child.textContent = label;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      var span = node.querySelector("span");
      if (span && node.childElementCount === 1) span.textContent = label;
      else node.textContent = label;
    }
  }

  function retarget(node, oldKey, newKey) {
    if (!oldKey) {
      node.setAttribute("data-view", newKey);
      return;
    }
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
    if (!node.getAttribute("data-view")) node.setAttribute("data-view", newKey);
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

  function kpi(doc, label, value) {
    var box = el(doc, "div", "fjos-kpi");
    box.appendChild(el(doc, "b", null, value));
    box.appendChild(el(doc, "span", null, label));
    return box;
  }

  function homeCard(doc, materials) {
    var counts = materials.counts || {};
    var classified = counts.classified || {};
    var card = el(doc, "section", "fjos-card");
    card.id = "fjos-home-materials";
    card.appendChild(el(doc, "h3", null, "素材与夜间生产"));
    card.appendChild(el(doc, "p", "fjos-muted", materials.version_label + " · 数据 " + materials.snapshot_time + " " + materials.timezone));
    var grid = el(doc, "div", "fjos-kpis");
    grid.appendChild(kpi(doc, "管家整理", String(counts.butler_organized)));
    grid.appendChild(kpi(doc, "当日 R00-IN", String(counts.today_new_r00_in)));
    grid.appendChild(kpi(doc, "待同步", String(counts.pending_sync)));
    grid.appendChild(kpi(doc, "待处理", String(counts.pending_process)));
    grid.appendChild(kpi(doc, "S/A/B/C", [classified.S, classified.A, classified.B, classified.C].join("/")));
    grid.appendChild(kpi(doc, "已分配任务", String(counts.tasks_assigned)));
    grid.appendChild(kpi(doc, "已完成作品", String(counts.outputs_completed)));
    card.appendChild(grid);
    var receive = (materials.fields || []).filter(function (field) { return field.key === "last_transfer_receive_time"; })[0];
    card.appendChild(el(doc, "p", "fjos-muted", "最后接收：" + (receive ? receive.value : "尚无") + " · " + ((materials.locks && materials.locks.summary) || "三锁仍关")));
    var blocker = (materials.blockers || [])[0];
    if (blocker) card.appendChild(el(doc, "p", "fjos-warn", "阻塞：" + blocker.summary));
    return card;
  }

  function materialsPanel(doc, materials, panelId) {
    var panel = el(doc, "section");
    panel.id = panelId;
    panel.setAttribute("data-fjos-panel", "materials");
    panel.setAttribute("data-view", materials.view_id || "materials");
    panel.appendChild(el(doc, "h2", null, materials.nav_label || "素材运营中心"));
    panel.appendChild(el(doc, "p", "fjos-banner", materials.preview_banner || ""));
    panel.appendChild(el(doc, "p", "fjos-muted", "版本 " + materials.version_label + " · 页面更新 " + materials.page_updated + "（北京时间，UTC+8） · 数据时间 " + materials.snapshot_time + " " + materials.timezone));

    var counts = materials.counts || {};
    var classified = counts.classified || {};
    var countsCard = el(doc, "div", "fjos-card");
    countsCard.appendChild(el(doc, "h3", null, "真实计数"));
    var grid = el(doc, "div", "fjos-kpis");
    grid.appendChild(kpi(doc, "管家整理", String(counts.butler_organized)));
    grid.appendChild(kpi(doc, "当日 R00-IN", String(counts.today_new_r00_in)));
    grid.appendChild(kpi(doc, "待同步", String(counts.pending_sync)));
    grid.appendChild(kpi(doc, "待处理", String(counts.pending_process)));
    grid.appendChild(kpi(doc, "已提取", String(counts.extracted)));
    grid.appendChild(kpi(doc, "S/A/B/C", [classified.S, classified.A, classified.B, classified.C].join("/")));
    grid.appendChild(kpi(doc, "已更新知识", String(counts.knowledge_updated_today)));
    grid.appendChild(kpi(doc, "已分配任务", String(counts.tasks_assigned)));
    grid.appendChild(kpi(doc, "已完成作品", String(counts.outputs_completed)));
    countsCard.appendChild(grid);
    panel.appendChild(countsCard);

    var detailCard = el(doc, "div", "fjos-card");
    detailCard.appendChild(el(doc, "h3", null, "状态字段"));
    (materials.fields || []).forEach(function (field) {
      var row = el(doc, "div", "fjos-row");
      row.appendChild(el(doc, "span", null, field.label));
      var value = el(doc, "b", field.value === "UNKNOWN" ? "fjos-warn" : null, field.value);
      row.appendChild(value);
      detailCard.appendChild(row);
      if (field.detail) detailCard.appendChild(el(doc, "p", "fjos-muted", field.detail));
    });
    panel.appendChild(detailCard);

    var lockCard = el(doc, "div", "fjos-card");
    lockCard.appendChild(el(doc, "h3", null, (materials.locks && materials.locks.summary) || "三锁仍关"));
    var locks = el(doc, "ul", "fjos-list");
    ((materials.locks && materials.locks.items) || []).forEach(function (item) {
      var line = item.name + "：" + item.state;
      if (item.note) line += "（" + item.note + "）";
      locks.appendChild(el(doc, "li", null, line));
    });
    lockCard.appendChild(locks);
    lockCard.appendChild(el(doc, "p", "fjos-muted", "路径只用逻辑名：" + (materials.paths || []).join("、")));
    panel.appendChild(lockCard);

    var blockCard = el(doc, "div", "fjos-card");
    blockCard.appendChild(el(doc, "h3", null, "失败及阻塞"));
    if (!(materials.blockers || []).length) blockCard.appendChild(el(doc, "p", null, "无"));
    (materials.blockers || []).forEach(function (blocker) {
      var box = el(doc, "div");
      box.appendChild(el(doc, "p", "fjos-warn", blocker.summary));
      if (blocker.evidence_time) box.appendChild(el(doc, "p", "fjos-muted", "证据时间 " + blocker.evidence_time));
      if (blocker.note) box.appendChild(el(doc, "p", null, blocker.note));
      if (blocker.transfer_inbox_new != null) {
        box.appendChild(el(doc, "p", null, "中转收件箱新增 " + blocker.transfer_inbox_new + " · 正式库误落增量 " + blocker.formal_lib_diverted_delta));
      }
      blockCard.appendChild(box);
    });
    panel.appendChild(blockCard);

    var human = el(doc, "div", "fjos-card");
    human.id = "fjos-materials-human";
    human.appendChild(el(doc, "h3", null, "需要人工审批"));
    human.appendChild(el(doc, "p", "fjos-muted", "只读列出。此预览不能批准、不能派单。"));
    var humanList = el(doc, "ul", "fjos-list");
    (materials.need_human || []).forEach(function (item) { humanList.appendChild(el(doc, "li", null, item)); });
    if (!(materials.need_human || []).length) human.appendChild(el(doc, "p", null, "无"));
    human.appendChild(humanList);
    panel.appendChild(human);

    var items = el(doc, "div", "fjos-card");
    items.appendChild(el(doc, "h3", null, "素材条目"));
    if (!(materials.items || []).length) items.appendChild(el(doc, "p", null, "尚无。不编造 S/A/B/C 分类列表或素材条目。"));
    panel.appendChild(items);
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
      "var nav=document.getElementById('fjos-nav-materials');",
      "var panel=document.querySelector('[data-fjos-panel=\"materials\"]');",
      "if(!nav||!panel)return;",
      "var template=panel.outerHTML;",
      "function live(){return document.querySelector('[data-fjos-panel=\"materials\"]');}",
      "function ensure(){var node=live();if(node)return node;var wrap=document.createElement('div');wrap.innerHTML=template;node=wrap.firstElementChild;var main=document.querySelector('main')||document.body;main.appendChild(node);return node;}",
      "function siblings(node){if(!node||!node.parentNode)return [];return Array.prototype.filter.call(node.parentNode.children,function(child){return child!==node;});}",
      "function show(){var node=ensure();siblings(node).forEach(function(child){child.classList.add('fjos-force-hide');});node.classList.remove('fjos-force-hide');node.classList.add('fjos-force-show');node.hidden=false;var parent=nav.parentNode;if(parent){Array.prototype.forEach.call(parent.querySelectorAll('button,a,[role=\"button\"]'),function(button){button.classList.remove('on','active','is-active','current');button.removeAttribute('aria-current');});}nav.classList.add('on','active');nav.setAttribute('aria-current','page');}",
      "function hide(){var node=live();if(!node)return;node.classList.remove('fjos-force-show');node.classList.add('fjos-force-hide');node.hidden=true;siblings(node).forEach(function(child){child.classList.remove('fjos-force-hide');});nav.classList.remove('on','active');nav.removeAttribute('aria-current');}",
      "nav.addEventListener('click',function(event){event.preventDefault();event.stopPropagation();show();},true);",
      "document.addEventListener('click',function(event){var target=event.target&&event.target.closest?event.target.closest('button,a,[role=\"button\"],[data-view],[data-nav]'):null;if(!target||target===nav||nav.contains(target))return;var node=live();if(node&&node.contains(target))return;if(!(nav.parentNode&&nav.parentNode.contains(target)))return;hide();},true);",
      "})();"
    ].join("");
  }

  function upgrade(html, materials) {
    materials = materials || {};
    var doc = new DOMParser().parseFromString(html, "text/html");
    if (doc.querySelector("[data-fjos-panel='materials']")) {
      return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    }
    replaceExact(doc, "V1.2 脱敏预览", materials.version_label || "V1.3 脱敏预览（素材运营中心增量）");
    replaceExact(doc, "工作首页 V1.2 闭环预览", "工作首页 V1.3 闭环预览");

    var style = el(doc, "style");
    style.id = "fjos-v13-style";
    style.textContent = STYLE;
    (doc.head || doc.documentElement).appendChild(style);

    var knowledge = findControl(doc, /知识与资产/);
    var content = findControl(doc, /内容生产/);
    var home = findControl(doc, /工作首页/);
    var inbox = findControl(doc, /待我处理/);
    var auto = findControl(doc, /自动化工作流/);
    var oldKey = viewKey(knowledge);
    var knowledgePanel = findPanel(doc, knowledge);
    var panelId = "fjos-view-materials";
    if (knowledgePanel && knowledgePanel.id && oldKey && knowledgePanel.id.indexOf(oldKey) !== -1) {
      panelId = knowledgePanel.id.split(oldKey).join("materials");
    }

    var nav = knowledge ? knowledge.cloneNode(true) : el(doc, "button", null, materials.nav_label || "素材运营中心");
    nav.id = "fjos-nav-materials";
    nav.setAttribute("data-fjos-injected", "materials");
    nav.setAttribute("type", "button");
    setLabel(nav, materials.nav_label || "素材运营中心");
    retarget(nav, oldKey, materials.view_id || "materials");
    ["active", "on", "is-active", "current"].forEach(function (name) { nav.classList.remove(name); });
    nav.removeAttribute("aria-current");

    if (knowledge && knowledge.parentNode) {
      if (content && content.parentNode === knowledge.parentNode) knowledge.parentNode.insertBefore(nav, content);
      else knowledge.parentNode.insertBefore(nav, knowledge.nextSibling);
    } else {
      var navHost = doc.querySelector("nav, aside") || doc.body;
      navHost.appendChild(nav);
    }

    var panel = materialsPanel(doc, materials, panelId);
    if (knowledgePanel) {
      panel.className = knowledgePanel.className;
      ["active", "on", "is-active", "current", "show"].forEach(function (name) { panel.classList.remove(name); });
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
    if (inboxPanel && !(materials.need_human || []).length) {
      inboxPanel.appendChild(noteCard(doc, "素材运营 · 待人工", ["无"]));
    } else if (inboxPanel) {
      var lines = (materials.need_human || []).slice();
      lines.push("只读。此预览不能真实派单。");
      inboxPanel.appendChild(noteCard(doc, "素材运营 · 待人工", lines));
    }

    var autoPanel = findPanel(doc, auto);
    if (autoPanel) {
      var automation = (materials.fields || []).filter(function (field) { return field.key === "automation"; })[0];
      var night = (materials.fields || []).filter(function (field) { return field.key === "last_successful_night_run"; })[0];
      autoPanel.appendChild(noteCard(doc, "素材夜间批次", [
        (automation && automation.value) || "尚未自动化，由总调度按点执行",
        "最后一次成功运行：" + ((night && night.value) || "尚无成功运行")
      ]));
    }

    var boot = el(doc, "script");
    boot.id = "fjos-v13-boot";
    boot.textContent = bootSource();
    (doc.body || doc.documentElement).appendChild(boot);
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  root.FJOS_UPGRADE_V13 = upgrade;
})(typeof globalThis !== "undefined" ? globalThis : this);
