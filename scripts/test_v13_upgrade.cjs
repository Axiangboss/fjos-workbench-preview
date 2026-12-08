"use strict";

const { readFileSync } = require("node:fs");
const { JSDOM } = require("jsdom");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const materials = JSON.parse(readFileSync(path.join(root, "data/materials.json"), "utf8"));
const source = readFileSync(path.join(__dirname, "fjos_v13_upgrade.js"), "utf8");
const formal = materials.formal_r00;
const phone = materials.phone_inbox;
const transfer = materials.transfer_inbox_旁证;
const counts = materials.counts;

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

assert(!source.includes("186"), "renderer hardcodes the phone count");
assert(!source.includes("喜剧段子"), "renderer copies a mockup category");
assert(!source.includes("R00-20261127-01"), "renderer hardcodes a card id");
assert(!source.includes("</script>"), "upgrade script would break the gate");
assert(!/\\\\|192\.168|\/workspace\/|password\s*[:=]/i.test(JSON.stringify(materials)), "materials leaked a secret-shaped string");

const delegated = `<!DOCTYPE html><html><head><title>丰匠 AI 经营工作台 · V1.2 脱敏预览</title></head><body>
<aside>
  <div class="brand">FENGJIANG · V1.2 脱敏预览</div>
  <button type="button" class="active" data-view="home">01 工作首页</button>
  <button type="button" data-view="knowledge">08 知识与资产</button>
  <button type="button" data-view="content">09 内容生产与发布</button>
  <button type="button" data-view="inbox">02 待我处理</button>
  <button type="button" data-view="auto">06 自动化工作流</button>
</aside>
<main>
  <section id="view-home" class="active" data-view="home"><h2>工作首页 V1.2 闭环预览</h2><p>V1.2 本轮真实交付</p></section>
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
  assert(!/喜剧段子|故事创意|累计收到素材|疑似重复创意|界面示意/.test(text), name + " kept mockup demo copy");
  return { out, doc };
}

const shareTotal = formal.categories.reduce((sum, cat) => sum + Number(cat.file_count || 0), 0);
const expectations = [
  materials.version_label,
  materials.snapshot_time,
  materials.page_updated,
  materials.preview_banner,
  "不得计已整理",
  "旁证/过期",
  "无法确认",
  "未知",
  "原始段子",
  "改编",
  "已生成视频",
  "无上次成功时间",
  String(formal.card_count),
  String(formal.category_count),
  String(phone.file_total),
  String(transfer.production_assigned),
  phone.latest_mtime,
  transfer.evidence_time,
];
formal.categories.forEach((cat) => {
  expectations.push(cat.label);
  expectations.push(cat.latest_file);
  const width = Math.round((Number(cat.file_count) / shareTotal) * 100);
  expectations.push(width + "%");
});
formal.cards.forEach((card) => expectations.push(card.id));
Object.keys(phone.by_ext).forEach((key) => expectations.push(key + " " + phone.by_ext[key]));

const first = check("delegated", delegated, expectations);
assert(first.doc.querySelector("#fjos-home-materials"), "home card");
const homeText = first.doc.querySelector("#fjos-home-materials").textContent;
for (const label of ["正式卡片", "分类", "收件箱文件", "中转赋号·旁证"]) {
  assert(homeText.includes(label), "home card missing " + label);
}
assert(homeText.includes(String(formal.card_count)), "home card uses the formal card count");
assert(homeText.includes(String(phone.file_total)), "home card uses the inbox count");
assert(first.doc.body.textContent.includes("V1.2 本轮真实交付"), "historical V1.2 wording must stay");
assert(first.doc.querySelector(".brand").textContent.includes(materials.version_label), "sidebar version");
assert(first.doc.querySelector("#view-home h2").textContent === "工作首页 " + materials.version_label.split(" ")[0] + " 闭环预览", "home title");
assert(first.doc.querySelector("#view-inbox").textContent.includes(materials.need_human[0]), "inbox human item");
assert(first.doc.querySelector("#view-auto").textContent.includes("无上次成功时间"), "auto note keeps the offline process zone explicit");
assert(first.doc.getElementById("fjos-v13-boot"), "boot script");
assert(first.doc.querySelectorAll("[data-fjos-cat]").length === formal.categories.length, "one row per category");
assert(!first.doc.getElementById("fjos-nav-materials").classList.contains("active"), "materials nav starts unselected");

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

const second = check("onclick", onclick, ["旁证/过期", "无法确认"]);
const onclickButton = second.doc.getElementById("fjos-nav-materials");
assert(onclickButton.getAttribute("onclick").includes("show('materials')"), "onclick retarget");
assert(!onclickButton.getAttribute("onclick").includes("knowledge"), "old view key removed from onclick");
const contentButton = [...second.doc.querySelectorAll("button")].find((node) => node.textContent.includes("内容生产"));
assert(contentButton.getAttribute("onclick").includes("show('content')"), "content onclick stays");

const live = new JSDOM(first.out, { runScripts: "dangerously" });
const liveDoc = live.window.document;
const liveNav = liveDoc.getElementById("fjos-nav-materials");
const livePanel = liveDoc.querySelector("[data-fjos-panel='materials']");
const homeButton = liveDoc.querySelector("aside [data-view='home']");
const homeSection = liveDoc.querySelector("#view-home");
assert(livePanel.classList.contains("fjos-force-hide"), "panel hidden before click");
assert(homeButton.classList.contains("active"), "home stays highlighted before materials opens");
liveNav.click();
assert(livePanel.classList.contains("fjos-force-show"), "panel shown after click");
assert(livePanel.classList.contains("active"), "materials view is the active page");
assert(liveNav.classList.contains("active"), "materials nav is highlighted");
assert(!homeButton.classList.contains("active"), "previous nav highlight is cleared");
assert(!homeSection.classList.contains("active"), "previous page highlight is cleared");
assert(livePanel.textContent.includes(String(phone.file_total)), "shown panel keeps the real inbox count");

const november = liveDoc.querySelector("[data-fjos-cat='2026-11']");
november.click();
const visibleLists = [...liveDoc.querySelectorAll("[data-fjos-list]")].filter((list) => !list.hidden);
assert(visibleLists.length === 1 && visibleLists[0].getAttribute("data-fjos-list") === "2026-11", "only the clicked category opens");
assert(visibleLists[0].textContent.includes("R00-20261127-01"), "november list has its first card");
assert(!visibleLists[0].textContent.includes("R00-20261202-02"), "november list does not borrow december cards");
liveDoc.querySelector("[data-fjos-cat='2026-12']").click();
const december = [...liveDoc.querySelectorAll("[data-fjos-list]")].filter((list) => !list.hidden);
assert(december.length === 1 && december[0].getAttribute("data-fjos-list") === "2026-12", "december replaces november");
assert(december[0].textContent.includes("R00-20261202-02"), "december list has its latest card");

const inbox = liveDoc.getElementById("fjos-inbox");
assert(inbox && !inbox.open, "inbox summary starts collapsed");
liveDoc.querySelector("[data-fjos-jump='fjos-inbox']").click();
assert(inbox.open, "inbox click opens the raw-write summary");
assert(inbox.textContent.includes(String(phone.file_total)), "inbox shows the file total");
assert(inbox.textContent.includes(phone.latest_name), "inbox shows the one known latest name");
assert(inbox.textContent.includes("不得"), "inbox says the files are not organized");
assert(inbox.textContent.includes("不编造"), "inbox refuses invented titles");

liveDoc.querySelector("[data-fjos-refresh]").click();
assert(!liveDoc.getElementById("fjos-refresh-note").hidden, "refresh explains it cannot pretend to resync");
const dedupe = liveDoc.getElementById("fjos-dedupe").textContent;
assert(dedupe.includes("未知") && !dedupe.includes("R00-IN"), "dedupe stays unknown");
const transferBox = liveDoc.getElementById("fjos-transfer").textContent;
assert(transferBox.includes("旁证") && transferBox.includes("无上次成功时间"), "transfer is marked stale");
assert(transferBox.includes(String(transfer.production_assigned)), "transfer keeps the evidence count");
assert(!transferBox.includes("null"), "null live counts are not printed as null");

homeButton.click();
assert(livePanel.classList.contains("fjos-force-hide"), "panel hides when another nav item is clicked");
assert(!livePanel.classList.contains("active"), "materials page loses the active state");
assert(!liveNav.classList.contains("active"), "materials nav loses the highlight");
assert(homeButton.classList.contains("active"), "clicked nav item becomes the highlight");
assert(homeSection.classList.contains("active"), "clicked page becomes the active view");
assert(!homeSection.classList.contains("fjos-force-hide"), "home view is restored");

const twice = upgrade(first.out);
assert(twice.split("data-fjos-panel").length === first.out.split("data-fjos-panel").length, "second upgrade duplicated the panel");

const liNav = `<!DOCTYPE html><html><body>
<aside>
  <nav>
    <ul>
      <li class="active"><button type="button" class="active" data-view="knowledge">08 知识与资产</button></li>
      <li><button type="button" data-view="content">09 内容生产与发布</button></li>
    </ul>
  </nav>
  <nav>
    <button type="button" class="active" data-view="auto">06 自动化工作流</button>
  </nav>
</aside>
<main>
  <section id="view-knowledge" class="active" data-view="knowledge"><p>知识</p></section>
  <section id="view-content" data-view="content"><p>内容</p></section>
  <section id="view-auto" data-view="auto"><p>自动</p></section>
</main>
</body></html>`;
const liLive = new JSDOM(upgrade(liNav), { runScripts: "dangerously" });
const liDoc = liLive.window.document;
const labels = [...liDoc.querySelectorAll("aside li")].map((node) => node.textContent.replace(/\s+/g, " ").trim());
assert(labels.join("|") === "08 知识与资产|素材运营中心|09 内容生产与发布", "li nav order " + labels.join("|"));
const knowledgeLi = liDoc.querySelector("aside li");
assert(!knowledgeLi.textContent.includes("素材运营中心"), "materials item is not nested in the knowledge item");
const otherNav = liDoc.querySelector("aside [data-view='auto']");
assert(otherNav.classList.contains("active"), "a second nav group can start highlighted");
liDoc.getElementById("fjos-nav-materials").click();
assert(!knowledgeLi.classList.contains("active"), "knowledge li highlight clears");
assert(!knowledgeLi.querySelector("button").classList.contains("active"), "knowledge button highlight clears");
assert(!otherNav.classList.contains("active"), "highlight outside the same nav group clears");
const materialsLi = liDoc.getElementById("fjos-nav-materials").closest("li");
assert(materialsLi !== knowledgeLi && materialsLi.classList.contains("active"), "materials li is the highlighted item");
assert(liDoc.querySelector("[data-fjos-panel='materials']").classList.contains("active"), "materials page matches the nav");
liDoc.querySelector("aside [data-view='content']").click();
assert(!liDoc.getElementById("fjos-nav-materials").classList.contains("active"), "leaving materials clears its button");
assert(!materialsLi.classList.contains("active"), "leaving materials clears its li");
assert(liDoc.querySelector("aside [data-view='content']").classList.contains("active"), "content button is highlighted");
assert(liDoc.querySelector("#view-content").classList.contains("active"), "content page is active");
assert(liDoc.querySelector("[data-fjos-panel='materials']").classList.contains("fjos-force-hide"), "materials hides for the li nav too");

assert(counts.formal_r00_cards === formal.card_count, "snapshot counts agree");
assert(counts.phone_inbox_files === phone.file_total, "snapshot phone count agrees");
assert(counts.pending_process_live === null, "live pending stays unknown in this snapshot");

console.log("v13 upgrade checks passed");
