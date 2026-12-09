(function (root) {
  "use strict";

  var VISUAL_PAGE_UPDATED = "2026-12-09 22:40:00";
  var NOT_CONNECTED = "尚未接通：此预览不会派单、不会写正式库、不会恢复断点，也不会把任务标成已验收。";

  var MODULES = [
    { test: /工作首页/, label: "静态展示", note: "加密快照。驾驶舱叠在本页上方，原任务正文还在。" },
    { test: /待我处理/, label: "静态展示", note: "待决定与归档是快照。本层没有新的审批结果。" },
    { test: /统一任务中心/, label: "静态展示", note: "任务正文是快照。若出现「模拟已记」，那个按钮是模拟功能。" },
    { test: /项目管理/, label: "静态展示", note: "只读聚合。本层不写进度百分比。" },
    { test: /AI 团队管理/, label: "静态展示", note: "能力矩阵是快照。" },
    { test: /能力中心/, label: "静态展示", note: "与 AI 团队同源快照。" },
    { test: /自动化工作流/, label: "静态展示", note: "队列命令在预览里关闭。导出若只下载本地文件，那是模拟功能。" },
    { test: /日程与计划/, label: "尚未接通", note: "没有独立日历权威源。驾驶舱不排假日程。" },
    { test: /知识与资产/, label: "静态展示", note: "现有指针是快照。入库与浏览尚未接通。" },
    { test: /内容生产/, label: "静态展示", note: "生产卡片是快照。复制提示若出现，是模拟功能。" },
    { test: /品牌与商业/, label: "静态展示", note: "不是实时经营看板。" },
    { test: /设备与网络/, label: "静态展示", note: "设备表是较早快照。共享盘自动同步尚未接通。" },
    { test: /成果复盘/, label: "静态展示", note: "交付清单是快照，不是今日新成果。" },
    { test: /系统设置/, label: "静态展示", note: "边界说明，没有设置表单。" },
    { test: /素材运营中心/, label: "真实数据", note: "计数来自素材快照。空值写无法确认。中转赋号是旁证/过期，不是实时收件箱。" }
  ];

  var STYLE = [
    "html.fjos-ab{background:#F4F1E9}",
    "html.fjos-ab body{background:#F4F1E9 !important;color:#1B2430}",
    "html.fjos-ab aside,html.fjos-ab .sidebar{background:#17283B !important;color:#F4F1E9 !important}",
    "html.fjos-ab aside .brand,html.fjos-ab .sidebar .brand{color:#F4F1E9}",
    "html.fjos-ab aside button,html.fjos-ab aside a,html.fjos-ab .sidebar button,html.fjos-ab .sidebar a{color:#E7E2D6;border-radius:8px}",
    "html.fjos-ab aside button.on,html.fjos-ab aside button.active,html.fjos-ab aside button.is-active,html.fjos-ab aside button.current,",
    "html.fjos-ab aside a.on,html.fjos-ab aside a.active,html.fjos-ab aside a.is-active,html.fjos-ab aside [aria-current='page'],",
    "html.fjos-ab .sidebar button.on,.sidebar button.active{background:#24364C !important;color:#fff !important;box-shadow:inset 3px 0 0 #879078}",
    "html.fjos-ab aside .fjos-src,html.fjos-ab .sidebar .fjos-src{margin-left:8px;font-size:10px;line-height:1.4;padding:1px 6px;border-radius:999px;background:rgba(244,241,233,.14);color:#F4F1E9;font-weight:500}",
    "html.fjos-ab [class*='card'],html.fjos-ab [class*='panel'],html.fjos-ab [class*='kpi']{border-color:#E3DDD2 !important;border-radius:12px}",
    "#fjos-cockpit{box-sizing:border-box;margin:0 0 16px;color:#1B2430;font:14px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif}",
    "#fjos-cockpit *{box-sizing:border-box}",
    "#fjos-cockpit .fjos-kicker{margin:0 0 4px;color:#879078;font-size:12px;letter-spacing:.14em}",
    "#fjos-cockpit h2{margin:0 0 6px;color:#17283B;font-size:22px;font-weight:680;letter-spacing:-.3px}",
    "#fjos-cockpit h3{margin:0;color:#17283B;font-size:15px;font-weight:650}",
    "#fjos-cockpit .fjos-lead{margin:0 0 12px;color:#5C6558;font-size:13px}",
    "#fjos-cockpit .fjos-legend{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px;color:#5C6558;font-size:12px}",
    "#fjos-cockpit .fjos-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(260px,.85fr);gap:12px}",
    "#fjos-cockpit .fjos-block{background:#fff;border:1px solid #E3DDD2;border-radius:12px;padding:14px 14px 12px;box-shadow:0 8px 22px rgba(23,40,59,.04)}",
    "#fjos-cockpit .fjos-block.wide{grid-column:1 / -1}",
    "#fjos-cockpit .fjos-block-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}",
    "#fjos-cockpit p{margin:0 0 8px}",
    "#fjos-cockpit ul,#fjos-cockpit ol{margin:0 0 8px;padding-left:18px}",
    "#fjos-cockpit li{margin:4px 0}",
    "#fjos-cockpit .fjos-quiet{color:#5C6558;font-size:12px;margin:0}",
    ".fjos-badge{display:inline-flex;align-items:center;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:600;white-space:nowrap;background:#F4F1E9;color:#5C6558}",
    ".fjos-badge[data-kind='真实数据']{background:#E7EBE4;color:#3E4A38}",
    ".fjos-badge[data-kind='静态展示']{background:#F4F1E9;color:#5C6558}",
    ".fjos-badge[data-kind='模拟功能']{background:#F3EBE3;color:#7A5A32}",
    ".fjos-badge[data-kind='尚未接通']{background:#F6E8E4;color:#8A4E42}",
    "#fjos-cockpit .fjos-dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:0}",
    "#fjos-cockpit .fjos-dl div{background:#F4F1E9;border-radius:10px;padding:8px 10px}",
    "#fjos-cockpit .fjos-dl b{display:block;color:#17283B;font-size:16px;font-weight:680}",
    "#fjos-cockpit .fjos-dl span{color:#5C6558;font-size:12px}",
    "#fjos-cockpit .fjos-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}",
    "#fjos-cockpit button{font:inherit;cursor:pointer;border:1px solid #E3DDD2;background:#fff;color:#17283B;border-radius:10px;padding:8px 12px;min-height:40px}",
    "#fjos-cockpit button:hover{border-color:#879078}",
    "#fjos-cockpit button:focus-visible{outline:2px solid #879078;outline-offset:2px}",
    "#fjos-action-note{margin:8px 0 0;background:#F4F1E9;border:1px solid #E3DDD2;border-radius:10px;padding:8px 10px;color:#3E4A38}",
    ".fjos-module-tag{margin:0 0 10px;color:#5C6558;font-size:12px}",
    "@media (max-width:900px){",
    "html.fjos-ab body,html.fjos-ab .app,html.fjos-ab #app{display:flex !important;flex-direction:column !important}",
    "html.fjos-ab aside,html.fjos-ab .sidebar{width:100% !important;max-width:100% !important;min-height:0 !important;height:auto !important;flex:0 0 auto !important;display:flex !important;flex-direction:column !important;overflow:visible !important;position:sticky;top:0;z-index:30;box-sizing:border-box}",
    "html.fjos-ab [data-fjos-navrow]{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;overflow-x:auto !important;width:100% !important;max-width:100% !important;gap:6px;-webkit-overflow-scrolling:touch}",
    "html.fjos-ab aside .brand,html.fjos-ab .sidebar .brand{flex:0 0 auto}",
    "html.fjos-ab aside button,html.fjos-ab aside a,html.fjos-ab .sidebar button,html.fjos-ab .sidebar a{flex:0 0 auto !important;width:auto !important;display:inline-flex !important;align-items:center;white-space:nowrap;min-height:44px}",
    "html.fjos-ab aside .fjos-src,html.fjos-ab .sidebar .fjos-src{display:none}",
    "html.fjos-ab main{width:100% !important;min-width:0}",
    "#fjos-cockpit .fjos-grid{grid-template-columns:1fr}",
    "#fjos-cockpit button{min-height:44px}",
    "}"
  ].join("\n");

  function el(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function badge(doc, label) {
    var node = el(doc, "span", "fjos-badge", label);
    node.setAttribute("data-kind", label);
    return node;
  }

  function field(materials, key) {
    var list = (materials && materials.fields) || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  function textOf(value) {
    if (value === null || value === undefined || value === "") return "无法确认";
    return String(value);
  }

  function mapOf(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  function labelText(node) {
    var clone = node.cloneNode(true);
    var badges = clone.querySelectorAll("[data-fjos-source]");
    for (var i = 0; i < badges.length; i++) badges[i].remove();
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function matchModule(text) {
    var found = null;
    for (var i = 0; i < MODULES.length; i++) {
      if (MODULES[i].test.test(text)) found = MODULES[i];
    }
    return found;
  }

  function isNav(node) {
    if (!node || (node.closest && node.closest("#fjos-cockpit, [data-fjos-panel], main"))) return false;
    if (node.closest && node.closest("aside, nav, [role='navigation'], .sidebar")) return true;
    return /^(0?\d{2}b?\s|素材运营中心)/.test(labelText(node));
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
    return null;
  }

  function cssEscape(value) {
    if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(value);
    return String(value).replace(/[^A-Za-z0-9_-]/g, "\\$&");
  }

  function findPanel(doc, button) {
    var key = viewKey(button);
    if (!key) return null;
    var selectors = [
      "#view-" + cssEscape(key),
      "#panel-" + cssEscape(key),
      "#page-" + cssEscape(key),
      "#" + cssEscape(key),
      "[data-view='" + key + "']",
      "[data-panel='" + key + "']"
    ];
    for (var i = 0; i < selectors.length; i++) {
      var nodes;
      try { nodes = doc.querySelectorAll(selectors[i]); } catch (err) { continue; }
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        if (node === button || (button.contains && button.contains(node)) || (node.contains && node.contains(button))) continue;
        if (node.tagName === "BUTTON" || node.tagName === "A") continue;
        return node;
      }
    }
    return null;
  }

  function tagPanel(doc, panel, mod) {
    if (!panel || panel.querySelector("[data-fjos-module-tag]")) return;
    var line = el(doc, "p", "fjos-module-tag");
    line.setAttribute("data-fjos-module-tag", mod.label);
    line.appendChild(badge(doc, mod.label));
    line.appendChild(doc.createTextNode(" " + mod.note));
    panel.insertBefore(line, panel.firstChild);
  }

  function badgeNav(doc, node, mod) {
    var badgeNode = node.querySelector("[data-fjos-source]");
    if (!badgeNode) {
      badgeNode = el(doc, "span", "fjos-src", mod.label);
      node.appendChild(badgeNode);
    }
    badgeNode.textContent = mod.label;
    badgeNode.setAttribute("data-fjos-source", mod.label);
  }

  function block(doc, title, kind, wide) {
    var card = el(doc, "article", "fjos-block" + (wide ? " wide" : ""));
    var head = el(doc, "div", "fjos-block-head");
    head.appendChild(el(doc, "h3", null, title));
    head.appendChild(badge(doc, kind));
    card.appendChild(head);
    return card;
  }

  function countCell(doc, label, value) {
    var cell = el(doc, "div");
    cell.appendChild(el(doc, "b", null, textOf(value)));
    cell.appendChild(el(doc, "span", null, label));
    return cell;
  }

  function actionButton(doc, label, kind, note) {
    var button = el(doc, "button", null, label);
    button.type = "button";
    button.setAttribute("data-fjos-action", kind);
    button.setAttribute("data-fjos-note", note);
    return button;
  }

  function jumpButton(doc, label, target) {
    var button = el(doc, "button", null, label);
    button.type = "button";
    button.setAttribute("data-fjos-jump", target);
    return button;
  }

  function cockpit(doc, materials) {
    materials = materials || {};
    var counts = mapOf(materials.counts);
    var formal = mapOf(materials.formal_r00);
    var phone = mapOf(materials.phone_inbox);
    var ext = mapOf(phone.by_ext);
    var transfer = mapOf(materials["transfer_inbox_旁证"]);
    var health = mapOf(materials.sync_health);
    var transferHealth = mapOf(health.transfer_inbox);
    var processHealth = mapOf(health.process_zone);
    var formalHealth = mapOf(health.formal_r00);
    var dedupe = mapOf(materials.dedupe);
    var humans = materials.need_human || [];
    var blockers = materials.blockers || [];
    var locks = materials.locks || {};
    var legacy = field(materials, "last_transfer_receive_time");

    var rootNode = el(doc, "section");
    rootNode.id = "fjos-cockpit";
    var head = el(doc, "header", "fjos-cockpit-head");
    head.appendChild(el(doc, "p", "fjos-kicker", "经营驾驶舱"));
    head.appendChild(el(doc, "h2", null, "先看要你拍板的事"));
    head.appendChild(el(doc, "p", "fjos-lead", "A+B 视觉层 · " + VISUAL_PAGE_UPDATED + "（北京时间，UTC+8）。素材快照 " + textOf(materials.snapshot_time) + "。空值写无法确认。中转数字是旁证/过期，不是实时收件箱。"));
    var legend = el(doc, "div", "fjos-legend");
    ["真实数据", "静态展示", "模拟功能", "尚未接通"].forEach(function (kind) { legend.appendChild(badge(doc, kind)); });
    legend.appendChild(el(doc, "span", null, "每个模块只用其中一类。本层不写「已完成」。"));
    head.appendChild(legend);
    rootNode.appendChild(head);

    var grid = el(doc, "div", "fjos-grid");

    var overview = block(doc, "经营总览", "静态展示", false);
    overview.appendChild(el(doc, "p", null, "加密预览不会自动读取线上任务。下面各块只重排老板要看的事，原首页快照仍留在驾驶舱下方。"));
    overview.appendChild(el(doc, "p", "fjos-quiet", "设计稿里的示意数字没有抄进来。"));
    grid.appendChild(overview);

    var todo = block(doc, "老板待办与审批", humans.length ? "真实数据" : "静态展示", false);
    if (!humans.length) todo.appendChild(el(doc, "p", null, "素材快照里没有待人工事项。"));
    var humanList = el(doc, "ul");
    humans.forEach(function (item) { humanList.appendChild(el(doc, "li", null, item)); });
    if (humans.length) todo.appendChild(humanList);
    todo.appendChild(el(doc, "p", "fjos-quiet", "条目来自素材快照，只读。批准和驳回尚未接通。待我处理里的归档仍是原快照，本层没有新的决定。"));
    var decide = el(doc, "div", "fjos-actions");
    decide.appendChild(actionButton(doc, "批准", "approve", NOT_CONNECTED));
    decide.appendChild(actionButton(doc, "驳回", "reject", NOT_CONNECTED));
    todo.appendChild(decide);
    grid.appendChild(todo);

    var ai = block(doc, "AI 自动执行中心", "真实数据", false);
    ai.appendChild(el(doc, "p", null, "处理区：" + (processHealth.status === "offline" ? "离线" : textOf(processHealth.status)) + "。共享盘这一侧本轮不可达。"));
    ai.appendChild(el(doc, "p", null, "上次成功：" + (processHealth.last_success ? processHealth.last_success : "无上次成功时间")));
    ai.appendChild(el(doc, "p", "fjos-quiet", "一键下一步、AI 自动接续都尚未接通。点下去只会留下这句说明。"));
    var aiActions = el(doc, "div", "fjos-actions");
    aiActions.appendChild(actionButton(doc, "一键下一步", "next", NOT_CONNECTED));
    aiActions.appendChild(actionButton(doc, "AI 自动接续", "continue", NOT_CONNECTED));
    ai.appendChild(aiActions);
    grid.appendChild(ai);

    var health = block(doc, "系统健康状态", "真实数据", false);
    health.appendChild(el(doc, "p", null, textOf(locks.summary)));
    var lockList = el(doc, "ul");
    (locks.items || []).forEach(function (item) {
      var line = item.name + "：" + item.state;
      if (item.note) line += "（" + item.note + "）";
      lockList.appendChild(el(doc, "li", null, line));
    });
    if ((locks.items || []).length) health.appendChild(lockList);
    health.appendChild(el(doc, "p", null, "共享盘中转：" + textOf(transferHealth.status) + " · " + textOf(transferHealth.freshness) + "。上次成功：" + (transferHealth.last_success ? transferHealth.last_success : "无上次成功时间") + "。"));
    if (transferHealth.reason) health.appendChild(el(doc, "p", "fjos-quiet", transferHealth.reason));
    health.appendChild(el(doc, "p", null, "正式 R00：" + textOf(formalHealth.status) + " · 上次成功 " + textOf(formalHealth.last_success) + "。"));
    health.appendChild(el(doc, "p", "fjos-quiet", "原「设备与网络」仍是静态展示，本层不把它重测成在线。"));
    grid.appendChild(health);

    var progress = block(doc, "项目进度", "静态展示", false);
    progress.appendChild(el(doc, "p", null, "进度仍在原「项目管理」里按项目聚合。这里不写百分比，也不画进度条。"));
    progress.appendChild(jumpButton(doc, "打开原项目管理", "项目管理"));
    grid.appendChild(progress);

    var schedule = block(doc, "今日工作日程", "尚未接通", false);
    schedule.appendChild(el(doc, "p", null, "日程与计划没有独立日历权威源。这里不排假日程。"));
    schedule.appendChild(el(doc, "p", "fjos-quiet", "素材快照时间 " + textOf(materials.snapshot_time) + " 只作参照。中转证据时间不是今日日程。"));
    schedule.appendChild(jumpButton(doc, "打开原日程与计划", "日程与计划"));
    grid.appendChild(schedule);

    var results = block(doc, "经营数据及成果", "真实数据", true);
    results.appendChild(el(doc, "p", "fjos-quiet", "只列这份素材快照里的核实计数，不做图表。空值写无法确认，不用 0 顶上。"));
    var dl = el(doc, "div", "fjos-dl");
    dl.appendChild(countCell(doc, "正式 R00 卡片", formal.card_count != null ? formal.card_count : counts.formal_r00_cards));
    dl.appendChild(countCell(doc, "正式分类", formal.category_count != null ? formal.category_count : counts.formal_categories));
    dl.appendChild(countCell(doc, "手机收件箱", phone.file_total != null ? phone.file_total : counts.phone_inbox_files));
    dl.appendChild(countCell(doc, "中转赋号·旁证/过期", transfer.production_assigned != null ? transfer.production_assigned : counts["transfer_assigned_旁证"]));
    dl.appendChild(countCell(doc, "待处理实读", counts.pending_process_live));
    dl.appendChild(countCell(doc, "当日新增实读", counts.today_new_r00_in_live));
    dl.appendChild(countCell(doc, "管家整理", counts.butler_organized));
    results.appendChild(dl);
    results.appendChild(el(doc, "p", null, "收件箱分项：md " + textOf(ext.md) + " / png " + textOf(ext.png) + " / jpg " + textOf(ext.jpg) + "。不得计已整理。最新 " + textOf(phone.latest_mtime) + "。"));
    results.appendChild(el(doc, "p", null, "中转赋号标为旁证/过期。证据时间 " + textOf(transfer.evidence_time || (legacy && legacy.value)) + "。共享盘离线，不能当成实时收件箱。"));
    results.appendChild(el(doc, "p", null, "排重：" + textOf(dedupe.status) + "。原始段子、改编、已生成视频：未知。"));
    if (!(dedupe.links || []).length) results.appendChild(el(doc, "p", "fjos-quiet", dedupe.note || "关联表未齐，不编造。"));
    results.appendChild(el(doc, "p", "fjos-quiet", "成果复盘页仍是静态快照，本层不把它改写成今日成果。"));
    results.appendChild(jumpButton(doc, "打开原成果复盘", "成果复盘"));
    grid.appendChild(results);

    var alerts = block(doc, "任务异常及超时提醒", blockers.length ? "真实数据" : "尚未接通", true);
    if (!blockers.length) alerts.appendChild(el(doc, "p", null, "素材快照里没有阻塞记录。"));
    blockers.forEach(function (blocker) {
      var item = el(doc, "p", null, blocker.summary);
      alerts.appendChild(item);
      if (blocker.evidence_time) alerts.appendChild(el(doc, "p", "fjos-quiet", "证据时间 " + blocker.evidence_time));
    });
    alerts.appendChild(el(doc, "p", "fjos-quiet", "实时超时监控尚未接通，所以这里没有超时条数。"));
    grid.appendChild(alerts);

    var evidence = block(doc, "多 AI 交接及执行证据", "静态展示", true);
    evidence.appendChild(el(doc, "p", null, "正式 R00 上次成功：" + textOf(formalHealth.last_success)));
    evidence.appendChild(el(doc, "p", null, "中转旁证时间：" + textOf(transfer.evidence_time) + " · 旁证/过期，不是新的执行回执。"));
    evidence.appendChild(el(doc, "p", null, "处理区上次成功：" + (processHealth.last_success ? processHealth.last_success : "无上次成功时间")));
    blockers.forEach(function (blocker) {
      if (blocker.evidence_time) evidence.appendChild(el(doc, "p", null, blocker.summary + " · " + blocker.evidence_time));
    });
    evidence.appendChild(el(doc, "p", "fjos-quiet", "上面的时间来自素材快照。交接动作尚未接通，没有新的执行回执。"));
    var more = el(doc, "div", "fjos-actions");
    more.appendChild(actionButton(doc, "任务验收", "accept", NOT_CONNECTED));
    more.appendChild(actionButton(doc, "断点恢复", "recover", NOT_CONNECTED));
    more.appendChild(actionButton(doc, "多 AI 交接", "handoff", "尚未接通：不会发起交接。上面的证据时间只是素材快照里已有的记录。"));
    evidence.appendChild(more);
    grid.appendChild(evidence);

    var note = el(doc, "p");
    note.id = "fjos-action-note";
    note.hidden = true;
    grid.appendChild(note);
    rootNode.appendChild(grid);
    rootNode.appendChild(el(doc, "p", "fjos-quiet", "以下仍是原来的工作首页。"));
    return rootNode;
  }

  function bootSource() {
    return [
      "(function(){",
      "var root=document.getElementById('fjos-cockpit');",
      "if(!root||root.getAttribute('data-fjos-wired')==='1')return;",
      "root.setAttribute('data-fjos-wired','1');",
      "var note=document.getElementById('fjos-action-note');",
      "function stack(){if(!window.matchMedia||!window.matchMedia('(max-width:900px)').matches)return;var aside=document.querySelector('aside,.sidebar');if(!aside||!aside.parentElement)return;var parent=aside.parentElement;parent.style.display='flex';parent.style.flexDirection='column';aside.style.width='100%';aside.style.maxWidth='100%';aside.style.boxSizing='border-box';aside.style.display='flex';aside.style.flexDirection='column';aside.style.overflow='visible';aside.style.position='sticky';aside.style.top='0';var row=aside.querySelector('[data-fjos-navrow]');if(!row){row=document.createElement('div');row.setAttribute('data-fjos-navrow','1');row.style.display='flex';row.style.flexWrap='nowrap';row.style.overflowX='auto';row.style.gap='6px';row.style.width='100%';row.style.maxWidth='100%';var kids=[].slice.call(aside.children);kids.forEach(function(kid){if(kid.classList&&kid.classList.contains('brand'))return;if(kid.tagName==='BUTTON'||kid.tagName==='A'||kid.hasAttribute('data-view')||kid.id==='fjos-nav-materials')row.appendChild(kid);});aside.appendChild(row);}}",
      "stack();window.addEventListener('resize',stack);",
      "root.addEventListener('click',function(event){",
      "var button=event.target&&event.target.closest?event.target.closest('[data-fjos-action]'):null;",
      "if(button){event.preventDefault();event.stopPropagation();if(note){note.hidden=false;note.textContent=button.getAttribute('data-fjos-note')||'" + NOT_CONNECTED + "';var host=button.closest?button.closest('.fjos-block'):null;if(host)host.appendChild(note);}return;}",
      "var jump=event.target&&event.target.closest?event.target.closest('[data-fjos-jump]'):null;",
      "if(!jump)return;",
      "event.preventDefault();event.stopPropagation();",
      "var target=jump.getAttribute('data-fjos-jump')||'';",
      "var nodes=document.querySelectorAll('aside button,aside a,nav button,nav a,.sidebar button,.sidebar a');",
      "for(var i=0;i<nodes.length;i++){var node=nodes[i];if(node.closest&&node.closest('#fjos-cockpit'))continue;var text=(node.textContent||'').replace(/\\s+/g,' ');if(text.indexOf(target)!==-1){node.click();return;}}",
      "},true);",
      "})();"
    ].join("");
  }

  function ensureStyle(doc) {
    if (doc.getElementById("fjos-visual-ab-style")) return;
    var style = el(doc, "style");
    style.id = "fjos-visual-ab-style";
    style.textContent = STYLE;
    (doc.head || doc.documentElement).appendChild(style);
  }

  function upgrade(html, materials) {
    materials = materials || {};
    var doc = new DOMParser().parseFromString(html, "text/html");
    doc.documentElement.classList.add("fjos-ab");
    ensureStyle(doc);
    if (doc.title && doc.title.indexOf("工作台") !== -1 && doc.title.indexOf("A+B") === -1) {
      doc.title = doc.title + " · A+B 视觉层";
    }
    if (doc.getElementById("fjos-cockpit")) {
      return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    }

    var controls = doc.querySelectorAll("button, a, [role='button'], [data-view]");
    for (var i = 0; i < controls.length; i++) {
      var control = controls[i];
      if (!isNav(control)) continue;
      var mod = matchModule(labelText(control));
      if (!mod) continue;
      badgeNav(doc, control, mod);
      tagPanel(doc, findPanel(doc, control), mod);
    }
    var materialsPanel = doc.querySelector("[data-fjos-panel='materials']");
    if (materialsPanel) tagPanel(doc, materialsPanel, MODULES[MODULES.length - 1]);

    var homeButton = null;
    for (var j = 0; j < controls.length; j++) {
      if (isNav(controls[j]) && /工作首页/.test(labelText(controls[j]))) homeButton = controls[j];
    }
    var home = homeButton ? findPanel(doc, homeButton) : doc.querySelector("#view-home, [data-view='home']");
    var card = cockpit(doc, materials);
    if (home) home.insertBefore(card, home.firstChild);
    else (doc.querySelector("main") || doc.body || doc.documentElement).appendChild(card);

    if (!doc.getElementById("fjos-visual-boot")) {
      var boot = el(doc, "script");
      boot.id = "fjos-visual-boot";
      boot.textContent = bootSource();
      (doc.body || doc.documentElement).appendChild(boot);
    }
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  root.FJOS_VISUAL_AB = upgrade;
})(typeof globalThis !== "undefined" ? globalThis : this);
