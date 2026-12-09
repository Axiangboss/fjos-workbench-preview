"use strict";

const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { JSDOM } = require("jsdom");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const materials = JSON.parse(readFileSync(path.join(root, "data/materials.json"), "utf8"));
const v13 = readFileSync(path.join(__dirname, "fjos_v13_upgrade.js"), "utf8");
const visual = readFileSync(path.join(__dirname, "fjos_visual_ab.js"), "utf8");
const CT = "137ba84b4ac48e0f147f4e4c9e904dfe119c3ab6b419b8dce6e84a40994af6da";

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function load(source, name) {
  const dom = new JSDOM("<!DOCTYPE html><body><script>" + source + "</script></body>", { runScripts: "dangerously" });
  const fn = dom.window[name];
  if (typeof fn !== "function") throw new Error(name + " was not installed");
  return fn;
}

const upgradeV13 = load(v13, "FJOS_UPGRADE_V13");
const upgradeAb = load(visual, "FJOS_VISUAL_AB");

const shell = `<!DOCTYPE html><html><head><title>丰匠 AI 经营工作台 · V1.2 脱敏预览</title></head><body>
<aside>
  <div class="brand">FENGJIANG · V1.2 脱敏预览</div>
  <button type="button" data-view="home">01 工作首页</button>
  <button type="button" data-view="inbox">02 待我处理</button>
  <button type="button" data-view="tasks">03 统一任务中心</button>
  <button type="button" data-view="projects">04 项目管理</button>
  <button type="button" data-view="team">05 AI 团队管理</button>
  <button type="button" data-view="skills">05b AI 能力中心</button>
  <button type="button" data-view="auto">06 自动化工作流</button>
  <button type="button" data-view="plan">07 日程与计划</button>
  <button type="button" data-view="knowledge">08 知识与资产</button>
  <button type="button" data-view="content">09 内容生产与发布</button>
  <button type="button" data-view="brand">10 品牌与商业</button>
  <button type="button" data-view="devices">11 设备与网络</button>
  <button type="button" data-view="review">12 成果复盘</button>
  <button type="button" data-view="settings">13 系统设置</button>
</aside>
<main>
  <section id="view-home" data-view="home"><h2>工作首页 V1.2 闭环预览</h2><p>V1.2 本轮真实交付</p></section>
  <section id="view-inbox" data-view="inbox" hidden><p>待决定</p></section>
  <section id="view-tasks" data-view="tasks" hidden><p>任务</p></section>
  <section id="view-projects" data-view="projects" hidden><p>项目</p></section>
  <section id="view-team" data-view="team" hidden><p>团队</p></section>
  <section id="view-skills" data-view="skills" hidden><p>能力</p></section>
  <section id="view-auto" data-view="auto" hidden><p>队列</p></section>
  <section id="view-plan" data-view="plan" hidden><p>日程</p></section>
  <section id="view-knowledge" data-view="knowledge" hidden><p>知识指针</p></section>
  <section id="view-content" data-view="content" hidden><p>内容</p></section>
  <section id="view-brand" data-view="brand" hidden><p>品牌</p></section>
  <section id="view-devices" data-view="devices" hidden><p>设备</p></section>
  <section id="view-review" data-view="review" hidden><p>复盘</p></section>
  <section id="view-settings" data-view="settings" hidden><p>设置</p></section>
</main>
</body></html>`;

const expected = {
  "01 工作首页": "静态展示",
  "02 待我处理": "静态展示",
  "03 统一任务中心": "静态展示",
  "04 项目管理": "静态展示",
  "05 AI 团队管理": "静态展示",
  "05b AI 能力中心": "静态展示",
  "06 自动化工作流": "静态展示",
  "07 日程与计划": "尚未接通",
  "08 知识与资产": "静态展示",
  "素材运营中心": "真实数据",
  "09 内容生产与发布": "静态展示",
  "10 品牌与商业": "静态展示",
  "11 设备与网络": "静态展示",
  "12 成果复盘": "静态展示",
  "13 系统设置": "静态展示",
};

const v13html = upgradeV13(shell, materials);
const once = upgradeAb(v13html, materials);
const doc = new JSDOM(once).window.document;
assert(doc.documentElement.classList.contains("fjos-ab"), "root class");
assert(doc.getElementById("fjos-visual-ab-style").textContent.includes("#17283B"), "navy");
assert(doc.getElementById("fjos-visual-ab-style").textContent.includes("#F4F1E9"), "cream");
assert(doc.getElementById("fjos-visual-ab-style").textContent.includes("#879078"), "olive");
assert(once.includes("@media (max-width:900px)"), "mobile rules");

const nav = [...doc.querySelectorAll("aside button")];
const labels = nav.map((node) => node.cloneNode(true));
labels.forEach((node) => node.querySelectorAll("[data-fjos-source]").forEach((badge) => badge.remove()));
const names = labels.map((node) => node.textContent.replace(/\s+/g, " ").trim());
assert(names.indexOf("08 知识与资产") < names.indexOf("素材运营中心"), "materials stays after knowledge");
assert(names.indexOf("素材运营中心") < names.indexOf("09 内容生产与发布"), "materials stays before content");
Object.entries(expected).forEach(([name, kind]) => {
  const button = nav.find((node) => node.textContent.replace(/\s+/g, " ").includes(name));
  assert(button, "missing nav " + name);
  assert(button.querySelector("[data-fjos-source]").getAttribute("data-fjos-source") === kind, name + " kind " + button.textContent);
});

const cockpit = doc.getElementById("fjos-cockpit");
assert(cockpit && cockpit.closest("#view-home"), "cockpit stays on the home view");
const cockpitText = cockpit.textContent;
for (const part of ["经营总览", "老板待办与审批", "AI 自动执行中心", "项目进度", "今日工作日程", "经营数据及成果", "系统健康状态", "一键下一步", "AI 自动接续", "任务验收", "断点恢复", "多 AI 交接", "任务异常及超时提醒"]) {
  assert(cockpitText.includes(part), "cockpit missing " + part);
}
assert(cockpitText.includes(String(materials.formal_r00.card_count)), "formal card count");
assert(cockpitText.includes(String(materials.formal_r00.category_count)), "category count");
assert(cockpitText.includes(String(materials.phone_inbox.file_total)), "inbox count");
assert(cockpitText.includes("md 137") && cockpitText.includes("png 29") && cockpitText.includes("jpg 20"), "inbox extensions");
assert(cockpitText.includes("旁证/过期"), "transfer is side evidence");
assert(cockpitText.includes("无法确认"), "null counts stay unconfirmed");
assert(cockpitText.includes("共享盘"), "offline share is named");
assert(cockpitText.includes("未知"), "dedupe stays unknown");
assert(cockpitText.includes(materials.need_human[0]), "real human item");
assert(!cockpitText.includes("null"), "null is not printed");
assert(!/S\s*0\s*·\s*A\s*0|0\/0\/0\/0|示例\s*0?3|喜剧段子/.test(cockpitText), "old zeros or demo copy leaked");
assert(cockpitText.includes("尚未接通"), "unconnected actions are named");
assert(doc.body.textContent.includes("V1.2 本轮真实交付"), "original home record stays");
assert(doc.querySelector("#view-home h2").textContent === "先看要你拍板的事", "cockpit title leads the home view");
assert([...doc.querySelectorAll("#view-home h2")].some((node) => node.textContent === "工作首页 V1.4 闭环预览"), "original home title stays");
assert(doc.querySelector("[data-fjos-panel='materials']").hidden, "materials panel still starts hidden");
assert((doc.querySelector("[data-fjos-panel='materials']").textContent.match(/管家整理/g) || []).length >= 1, "materials module remains");

const twice = upgradeAb(once, materials);
assert(twice.split('id="fjos-cockpit"').length === 2, "second pass duplicated the cockpit");

const live = new JSDOM(once, { runScripts: "dangerously" });
const liveDoc = live.window.document;
const next = [...liveDoc.querySelectorAll("[data-fjos-action='next']")][0];
next.click();
const note = liveDoc.getElementById("fjos-action-note");
assert(note && !note.hidden && note.textContent.includes("不会派单"), "next step states it is not connected");
assert(liveDoc.getElementById("fjos-cockpit").textContent.includes(materials.need_human[0]), "click keeps the real todo");
let jumped = false;
liveDoc.querySelector("[data-view='projects']").addEventListener("click", () => { jumped = true; });
liveDoc.querySelector("[data-fjos-jump='项目管理']").click();
assert(jumped, "project jump uses the existing nav button");

const index = readFileSync(path.join(root, "index.html"), "utf8");
const payload = JSON.parse(readFileSync(path.join(root, "payload.json"), "utf8"));
assert(createHash("sha256").update(payload.ct).digest("hex") === CT, "payload ciphertext hash");
assert(index.includes(payload.ct), "index still carries the ciphertext");
assert(index.includes("FJOS_VISUAL_AB"), "gate chains the visual layer");
assert(index.includes("#17283B") && index.includes("#F4F1E9") && index.includes("#879078"), "gate uses A+B");
assert(!/password\s*[:=]\s*\S/i.test(visual), "visual script has no password assignment");
assert(!visual.includes("186"), "visual script does not hardcode the inbox count");
assert(!visual.includes("R00-20261127-01"), "visual script does not hardcode a card id");
assert(materials.counts.formal_r00_cards === materials.formal_r00.card_count, "card count matches json");
assert(materials.counts.formal_categories === materials.formal_r00.category_count, "category count matches json");
assert(materials.counts.phone_inbox_files === materials.phone_inbox.file_total, "inbox count matches json");
assert(materials.counts.pending_process_live === null && materials.counts.today_new_r00_in_live === null, "unknown live counts stay null");
assert(materials.sync_health.transfer_inbox.status === "offline", "share transfer stays offline");
assert(materials.snapshot_time === "2026-12-08 22:29:41", "v14 snapshot time");
assert(index.includes("FJOS_UPGRADE_V13") && index.indexOf("FJOS_UPGRADE_V13") < index.indexOf("FJOS_VISUAL_AB"), "materials layer runs before the visual layer");

console.log("visual A+B checks passed");
