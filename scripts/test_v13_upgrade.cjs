"use strict";

const { readFileSync } = require("node:fs");
const { JSDOM } = require("jsdom");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const materials = JSON.parse(readFileSync(path.join(root, "data/materials.json"), "utf8"));
const source = readFileSync(path.join(__dirname, "fjos_v13_upgrade.js"), "utf8");

function upgrade(html) {
  const dom = new JSDOM("<!DOCTYPE html><body><script>" + source + "</script></body>", {
    runScripts: "dangerously",
  });
  if (typeof dom.window.FJOS_UPGRADE_V13 !== "function") {
    throw new Error("upgrade function was not installed");
  }
  return dom.window.FJOS_UPGRADE_V13(html, materials);
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const delegated = `<!DOCTYPE html><html><head><title>丰匠 AI 经营工作台 · V1.2 脱敏预览</title></head><body>
<aside>
  <div class="brand">FENGJIANG · V1.2 脱敏预览</div>
  <button type="button" data-view="home">01 工作首页</button>
  <button type="button" data-view="knowledge">08 知识与资产</button>
  <button type="button" data-view="content">09 内容生产与发布</button>
  <button type="button" data-view="inbox">02 待我处理</button>
  <button type="button" data-view="auto">06 自动化工作流</button>
</aside>
<main>
  <section id="view-home" data-view="home"><h2>工作首页 V1.2 闭环预览</h2><p>V1.2 本轮真实交付</p></section>
  <section id="view-knowledge" data-view="knowledge" hidden><p>知识指针</p></section>
  <section id="view-content" data-view="content" hidden><p>内容</p></section>
  <section id="view-inbox" data-view="inbox" hidden><p>待决定</p></section>
  <section id="view-auto" data-view="auto" hidden><p>队列</p></section>
</main>
</body></html>`;

const onclick = `<!DOCTYPE html><html><body>
<nav>
  <button type="button" onclick="show('knowledge')">08 知识与资产</button>
  <button type="button" onclick="show('content')">09 内容生产与发布</button>
</nav>
<main>
  <section id="view-knowledge"><p>知识</p></section>
  <section id="view-content"><p>内容</p></section>
</main>
</body></html>`;

function check(name, html, expectations) {
  const out = upgrade(html);
  const doc = new JSDOM(out).window.document;
  const nav = [...doc.querySelectorAll("button")].map((node) => node.textContent.replace(/\s+/g, " ").trim());
  const knowledge = nav.indexOf("08 知识与资产");
  const materialsNav = nav.indexOf("素材运营中心");
  const content = nav.indexOf("09 内容生产与发布");
  assert(knowledge !== -1 && materialsNav !== -1 && content !== -1, name + " nav missing " + nav.join(" | "));
  assert(knowledge < materialsNav && materialsNav < content, name + " nav order " + nav.join(" | "));
  const button = doc.getElementById("fjos-nav-materials");
  assert(button.getAttribute("data-view") === "materials", name + " view id");
  const panel = doc.querySelector("[data-fjos-panel='materials']");
  assert(panel, name + " panel");
  assert(panel.hidden, name + " panel starts hidden");
  const text = panel.textContent;
  for (const expected of expectations) assert(text.includes(expected), name + " missing " + expected);
  assert(!/\\\\|192\.168|\/workspace\/|password\s*[:=]/i.test(out), name + " leaked a secret-shaped string");
  return { out, doc };
}

const first = check("delegated", delegated, [
  "管家整理",
  "当日新增素材",
  "尚无成功运行",
  "2026-12-03 11:53:04",
  "尚无分母",
  "UNKNOWN",
  "三锁仍关",
  "微信／笔记同步助手当前落到正式库",
  "这 9 件不得计为已入库或已整理",
  "不得把对话里的积分数字写成已核实余额",
  "尚无。不编造",
  "V1.3 脱敏预览（素材运营中心增量）",
  "2026-12-08 19:48:00",
]);
assert(first.doc.querySelector("#fjos-home-materials"), "home card");
const homeText = first.doc.querySelector("#fjos-home-materials").textContent;
for (const label of ["管家整理", "当日 R00-IN", "待同步", "待处理", "S/A/B/C", "已分配任务", "已完成作品"]) {
  assert(homeText.includes(label), "home card missing " + label);
}
assert(homeText.includes("0/0/0/0"), "home classification zeros");
assert((homeText.match(/0/g) || []).length >= 6, "home card should show numeric zeros");
assert(first.doc.body.textContent.includes("V1.2 本轮真实交付"), "historical V1.2 wording must stay");
assert(first.doc.querySelector(".brand").textContent.includes("V1.3 脱敏预览（素材运营中心增量）"), "sidebar version");
assert(first.doc.querySelector("#view-home h2").textContent === "工作首页 V1.3 闭环预览", "home title");
assert(first.doc.querySelector("#view-inbox").textContent.includes("微信落点纠偏"), "inbox human item");
assert(first.doc.querySelector("#view-auto").textContent.includes("尚未自动化，由总调度按点执行"), "auto note");
assert(first.doc.getElementById("fjos-v13-boot"), "boot script");

const headed = `<!DOCTYPE html><html><body>
<aside>
  <button type="button" data-view="knowledge">08 知识与资产</button>
  <button type="button" data-view="content">09 内容生产与发布</button>
  <button type="button" data-view="auto">06 自动化工作流</button>
</aside>
<main>
  <section class="view" id="view-knowledge" data-view="knowledge"><h2>知识与资产</h2></section>
  <section class="view" id="view-content" data-view="content"><h2>内容生产与发布</h2></section>
  <section class="view" id="view-auto" data-view="auto"><h2>自动化工作流</h2></section>
</main>
</body></html>`;
const headedOut = upgrade(headed);
const headedDoc = new JSDOM(headedOut).window.document;
const asideButtons = [...headedDoc.querySelectorAll("aside button")].map((node) => node.textContent.replace(/\s+/g, " ").trim());
assert(asideButtons.indexOf("素材运营中心") > asideButtons.indexOf("08 知识与资产"), "headed nav stays in the aside");
assert(asideButtons.indexOf("素材运营中心") < asideButtons.indexOf("09 内容生产与发布"), "headed nav stays before content");
const headedPanel = headedDoc.querySelector("[data-fjos-panel='materials']");
assert(headedPanel && headedPanel.closest("main"), "materials panel stays in main");
assert(!headedPanel.closest("button"), "materials panel is not nested in a button");
assert(headedDoc.querySelector("#view-auto .fjos-injected-note"), "auto note stays in the auto view");
assert(!headedDoc.querySelector("aside button .fjos-injected-note"), "auto note is not nested in a nav button");

const divNav = `<!DOCTYPE html><html><body>
<aside>
  <div class="nav" data-view="knowledge">08 知识与资产</div>
  <div class="nav" data-view="content">09 内容生产与发布</div>
</aside>
<main>
  <section id="view-knowledge" data-view="knowledge"><h2>知识与资产</h2></section>
  <section id="view-content" data-view="content"><h2>内容生产与发布</h2></section>
</main>
</body></html>`;
const divDoc = new JSDOM(upgrade(divNav)).window.document;
const divLabels = [...divDoc.querySelectorAll("aside .nav, aside [data-fjos-injected]")].map((node) => node.textContent.replace(/\s+/g, " ").trim());
assert(divLabels.join("|") === "08 知识与资产|素材运营中心|09 内容生产与发布", "div nav order " + divLabels.join("|"));
assert(divDoc.querySelector("main [data-fjos-panel='materials']"), "div nav still puts the panel in main");

const second = check("onclick", onclick, ["接收→R00-IN→写中转→回读→回执 尚未实测通过"]);
const onclickButton = second.doc.getElementById("fjos-nav-materials");
assert(onclickButton.getAttribute("onclick").includes("show('materials')"), "onclick retarget");
assert(!onclickButton.getAttribute("onclick").includes("knowledge"), "old view key removed from onclick");

const live = new JSDOM(first.out, { runScripts: "dangerously" });
const liveDoc = live.window.document;
const liveNav = liveDoc.getElementById("fjos-nav-materials");
const livePanel = liveDoc.querySelector("[data-fjos-panel='materials']");
assert(livePanel.classList.contains("fjos-force-hide"), "panel hidden before click");
liveNav.click();
assert(livePanel.classList.contains("fjos-force-show"), "panel shown after click");
assert(livePanel.textContent.includes("当日新增素材"), "shown panel keeps the real fields");
liveDoc.querySelector("[data-view='home']").click();
assert(livePanel.classList.contains("fjos-force-hide"), "panel hides when another nav item is clicked");
assert(!liveDoc.querySelector("#view-home").classList.contains("fjos-force-hide"), "home view is restored");

const twice = upgrade(first.out);
assert(
  twice.split("data-fjos-panel").length === first.out.split("data-fjos-panel").length,
  "second upgrade duplicated the panel"
);

console.log("v13 upgrade checks passed");
