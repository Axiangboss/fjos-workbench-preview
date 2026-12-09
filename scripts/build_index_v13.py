#!/usr/bin/env python3
"""Assemble the V1.3 preview gate.

The existing AES-GCM ciphertext stays byte-for-byte the same, so the current
passphrase still decrypts the V1.2 workbench. After a local decrypt, the gate
inserts 素材运营中心 from data/materials.json. The passphrase is never read
or written.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CT_SHA256 = "137ba84b4ac48e0f147f4e4c9e904dfe119c3ab6b419b8dce6e84a40994af6da"
START = "<!-- FJOS_V13_UPGRADE_START -->"
END = "<!-- FJOS_V13_UPGRADE_END -->"
VISUAL_START = "<!-- FJOS_VISUAL_AB_START -->"
VISUAL_END = "<!-- FJOS_VISUAL_AB_END -->"
VISUAL_UPDATED = "2026-12-09 22:40:00"
GATE_STYLE = """
:root{--bg:#F4F1E9;--card:#fff;--ink:#17283B;--mut:#5C6558;--olive:#879078;--navy:#17283B;--line:#E3DDD2;--red:#A65D4E}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(900px 420px at 50% -12%, rgba(23,40,59,.07), transparent 62%), var(--bg);
  color:var(--ink);font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
.card{width:min(440px,92vw);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:28px 24px 22px;box-shadow:0 12px 32px rgba(23,40,59,.06)}
.eyebrow{display:flex;align-items:center;gap:8px;margin:0 0 8px;color:var(--olive);font-size:12px;letter-spacing:.14em}
.eyebrow i{width:8px;height:8px;border-radius:50%;background:var(--olive);display:inline-block}
h1{margin:0 0 6px;font-size:20px;font-weight:680;color:var(--navy)}
.sub{margin:0 0 18px;color:var(--mut);font-size:13px}
label{display:block;font-size:12px;color:var(--mut);margin:10px 0 6px}
input{width:100%;min-height:44px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff;color:var(--ink)}
input:focus{outline:2px solid var(--olive);outline-offset:1px;border-color:var(--olive)}
button{margin-top:16px;width:100%;min-height:44px;border:0;background:var(--navy);color:#F4F1E9;padding:11px 14px;border-radius:10px;font:inherit;font-weight:650;cursor:pointer}
button:focus-visible{outline:2px solid var(--olive);outline-offset:2px}
button:disabled{opacity:.6;cursor:default}
.err{color:var(--red);font-size:13px;min-height:1.3em;margin-top:10px}
.meta{margin-top:14px;font-size:11px;color:var(--mut)}
""".strip()
V13_WRITE = (
    "    const raw=await unlock(document.getElementById('user').value.trim(),document.getElementById('pass').value,payload)\n"
    "    const html=(window.FJOS_UPGRADE_V13?window.FJOS_UPGRADE_V13(raw,window.FJOS_MATERIALS):raw)\n"
    "    const doc=document.open('text/html')\n"
    "    doc.write(html)\n"
    "    doc.close()"
)
OLD_WRITE = (
    "    const html=await unlock(document.getElementById('user').value.trim(),document.getElementById('pass').value,payload)\n"
    "    const doc=document.open('text/html')\n"
    "    doc.write(html)\n"
    "    doc.close()"
)
CHAINED_WRITE = (
    "    const raw=await unlock(document.getElementById('user').value.trim(),document.getElementById('pass').value,payload)\n"
    "    const upgraded=(window.FJOS_UPGRADE_V13?window.FJOS_UPGRADE_V13(raw,window.FJOS_MATERIALS):raw)\n"
    "    const html=(window.FJOS_VISUAL_AB?window.FJOS_VISUAL_AB(upgraded,window.FJOS_MATERIALS):upgraded)\n"
    "    const doc=document.open('text/html')\n"
    "    doc.write(html)\n"
    "    doc.close()"
)
FORBIDDEN = [
    re.compile(r"\\\\(?:[A-Za-z\u4e00-\u9fff]{2,}|[0-9]{1,3}\.)"),
    re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b"),
    re.compile(r"(?i)password\s*[:=]\s*\S"),
    re.compile(r"(?i)api[_-]?key\s*[:=]"),
    re.compile(r"sk-[A-Za-z0-9]{8,}"),
    re.compile(r"/workspace/"),
    re.compile(r"192\.168"),
]


def load_materials() -> dict:
    data = json.loads((ROOT / "data" / "materials.json").read_text(encoding="utf-8"))
    if data.get("snapshot_id") == "materials-snapshot-20261208-1948":
        raise SystemExit("refusing the stale 19:48 zero snapshot")
    formal = data["formal_r00"]
    cards = formal["cards"]
    categories = formal["categories"]
    if not isinstance(cards, list) or not cards:
        raise SystemExit("formal cards missing")
    if formal["card_count"] != len(cards):
        raise SystemExit(f"card_count {formal['card_count']} != {len(cards)} cards")
    if formal["category_count"] != len(categories):
        raise SystemExit("category_count does not match categories")
    grouped: dict[str, int] = {}
    for card in cards:
        grouped[card["category"]] = grouped.get(card["category"], 0) + 1
    for cat in categories:
        got = grouped.get(cat["id"], 0)
        if got != cat["md_count"]:
            raise SystemExit(f"category {cat['id']} md_count {cat['md_count']} != cards {got}")
    phone = data["phone_inbox"]
    if sum(phone["by_ext"].values()) != phone["file_total"]:
        raise SystemExit("phone extensions do not sum to file_total")
    health = data["sync_health"]
    transfer_health = health["transfer_inbox"]
    if transfer_health.get("status") == "ok" or transfer_health.get("freshness") == "fresh":
        raise SystemExit("offline transfer must not be marked fresh")
    if transfer_health.get("last_success"):
        raise SystemExit("offline transfer must not claim a last success")
    formal_health = health["formal_r00"]
    if formal_health.get("status") != "ok" or formal_health.get("freshness") != "fresh":
        raise SystemExit("formal R00 health is not fresh")
    if not formal_health.get("last_success"):
        raise SystemExit("formal R00 missing last success")
    if health["process_zone"].get("status") == "offline" and data["counts"].get("pending_process_live") is not None:
        raise SystemExit("offline process zone cannot publish a live pending count")
    transfer = data["transfer_inbox_旁证"]
    status = str(transfer.get("status", "")) + str(transfer.get("note", ""))
    if "旁证" not in status:
        raise SystemExit("transfer must be labeled 旁证")
    counts = data["counts"]
    if counts["formal_r00_cards"] != formal["card_count"]:
        raise SystemExit("counts.formal_r00_cards mismatch")
    if counts["formal_categories"] != formal["category_count"]:
        raise SystemExit("counts.formal_categories mismatch")
    if counts["phone_inbox_files"] != phone["file_total"]:
        raise SystemExit("counts.phone mismatch")
    if counts["transfer_assigned_旁证"] != transfer["production_assigned"]:
        raise SystemExit("counts.transfer mismatch")
    if not isinstance(data["dedupe"].get("links"), list):
        raise SystemExit("dedupe links must be a list")
    if not data.get("preview_banner") or not data.get("snapshot_time") or not data.get("page_updated"):
        raise SystemExit("banner, snapshot_time and page_updated are required")
    return data


def upgrade_block(materials: dict, script: str) -> str:
    payload = json.dumps(materials, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    return (
        f"{START}\n"
        f"window.FJOS_MATERIALS={payload};\n"
        f"{script.strip()}\n"
        f"{END}\n"
    )


def visual_block(script: str) -> str:
    return f"{VISUAL_START}\n{script.strip()}\n{VISUAL_END}\n"


def rewrite_gate(html: str, materials: dict, script: str, visual: str) -> str:
    html = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", "", html, count=1, flags=re.S)
    html = re.sub(re.escape(VISUAL_START) + r".*?" + re.escape(VISUAL_END) + r"\n?", "", html, count=1, flags=re.S)
    html = re.sub(r"<style>.*?</style>", "<style>\n" + GATE_STYLE + "\n</style>", html, count=1, flags=re.S)
    title = "丰匠 AI 经营工作台 · V1.4 预览入口 · A+B"
    html = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", html, count=1, flags=re.S)
    if 'class="eyebrow"' not in html:
        html = html.replace(
            "<h1>丰匠 AI 经营工作台</h1>",
            '<p class="eyebrow"><i></i>经营预览</p>\n  <h1>丰匠 AI 经营工作台</h1>',
            1,
        )
    subtitle = (
        f"{materials['version_label']} · A+B 经营驾驶舱"
        f"<br>视觉层 {VISUAL_UPDATED}（北京时间，UTC+8）"
        f"<br>素材数据 {materials['snapshot_time']}（北京时间，UTC+8）"
        f"<br>{materials['preview_banner']}"
        "<br>请输入访问口令后查看。此页不会真实派单或控制系统。"
    )
    html = re.sub(r'<p class="sub">.*?</p>', f'<p class="sub">{subtitle}</p>', html, count=1, flags=re.S)
    html = re.sub(
        r'<p class="meta">.*?</p>',
        '<p class="meta">解密仅在你的手机或电脑浏览器本地完成，口令不会发到服务器。密文未改。</p>',
        html,
        count=1,
        flags=re.S,
    )
    anchor = "const err=document.getElementById('err')"
    if anchor not in html:
        raise SystemExit("gate script anchor missing")
    html = html.replace(anchor, upgrade_block(materials, script) + visual_block(visual) + anchor, 1)
    if CHAINED_WRITE not in html:
        if V13_WRITE in html:
            html = html.replace(V13_WRITE, CHAINED_WRITE, 1)
        elif OLD_WRITE in html:
            html = html.replace(OLD_WRITE, CHAINED_WRITE, 1)
        else:
            raise SystemExit("decrypt handoff was not found")
    label = json.dumps(materials["version_label"], ensure_ascii=True)
    updated = json.dumps(materials["page_updated"] + " Asia/Shanghai (UTC+8)", ensure_ascii=True)
    html, n_label = re.subn(
        r'"version_label":"[^"]*"',
        lambda _match: '"version_label":' + label,
        html,
        count=1,
    )
    html, n_updated = re.subn(
        r'"updated":"[^"]*"',
        lambda _match: '"updated":' + updated,
        html,
        count=1,
    )
    if n_label != 1 or n_updated != 1:
        raise SystemExit("payload metadata markers missing")
    return html


def rewrite_payload(materials: dict) -> None:
    path = ROOT / "payload.json"
    original = path.read_text(encoding="utf-8")
    data = json.loads(original)
    ct = data["ct"]
    if hashlib.sha256(ct.encode("ascii")).hexdigest() != CT_SHA256:
        raise SystemExit("payload ciphertext changed before metadata update")
    same_label = data.get("version_label") == materials["version_label"]
    same_updated = data.get("updated") == materials["page_updated"] + " Asia/Shanghai (UTC+8)"
    if same_label and same_updated:
        return
    data["version_label"] = materials["version_label"]
    data["updated"] = materials["page_updated"] + " Asia/Shanghai (UTC+8)"
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if json.loads(text)["ct"] != ct:
        raise SystemExit("rewriting payload.json changed the ciphertext")
    path.write_text(text + "\n", encoding="utf-8")


def assert_safe(text: str, label: str) -> None:
    for pattern in FORBIDDEN:
        match = pattern.search(text)
        if match:
            raise SystemExit(f"{label} contains forbidden material: {match.group(0)!r}")


def write_version(materials: dict) -> None:
    text = (
        f"{materials['version_label']}\n"
        f"page_updated: {materials['page_updated']} Asia/Shanghai (UTC+8)\n"
        f"data_snapshot: {materials['snapshot_time']} Asia/Shanghai (UTC+8)\n"
        f"snapshot_id: {materials['snapshot_id']}\n"
        "payload_ct_sha256: "
        + CT_SHA256
        + "\n"
        "visual_layer: A+B cockpit navy #17283B / cream #F4F1E9 / olive #879078\n"
        f"visual_updated: {VISUAL_UPDATED} Asia/Shanghai (UTC+8)\n"
        "order: after decrypt, materials layer FJOS_UPGRADE_V13 then visual layer FJOS_VISUAL_AB\n"
        "gate: existing PBKDF2-SHA256 / AES-256-GCM ciphertext kept\n"
        "live_entry: https://axiangboss.github.io/fjos-workbench-preview/ serves main; this file is the branch preview shell\n"
    )
    (ROOT / "VERSION.txt").write_text(text, encoding="utf-8")


def main() -> int:
    materials = load_materials()
    script = (ROOT / "scripts" / "fjos_v13_upgrade.js").read_text(encoding="utf-8")
    visual = (ROOT / "scripts" / "fjos_visual_ab.js").read_text(encoding="utf-8")
    if "</script>" in script.lower() or "</script>" in visual.lower():
        raise SystemExit("upgrade script cannot contain a script end tag")
    if f'VISUAL_PAGE_UPDATED = "{VISUAL_UPDATED}"' not in visual:
        raise SystemExit("visual timestamp drifted from the gate")
    html = rewrite_gate((ROOT / "index.html").read_text(encoding="utf-8"), materials, script, visual)
    assert_safe(script, "upgrade script")
    assert_safe(visual, "visual script")
    assert_safe(json.dumps(materials, ensure_ascii=False), "materials.json")
    payload = json.loads((ROOT / "payload.json").read_text(encoding="utf-8"))
    if hashlib.sha256(payload["ct"].encode("ascii")).hexdigest() != CT_SHA256:
        raise SystemExit("refusing to build: ciphertext hash drifted")
    if payload["ct"] not in html:
        raise SystemExit("index.html no longer contains the original ciphertext")
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    rewrite_payload(materials)
    write_version(materials)
    print(f"built {materials['version_label']} + A+B visual")
    print(f"visual_updated {VISUAL_UPDATED} Asia/Shanghai")
    print(f"page_updated {materials['page_updated']} Asia/Shanghai")
    print(f"data_snapshot {materials['snapshot_time']}")
    print(f"payload ct unchanged {CT_SHA256}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
