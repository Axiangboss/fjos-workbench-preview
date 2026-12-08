#!/usr/bin/env python3
"""Assemble the V1.4 preview gate.

The existing AES-GCM ciphertext stays byte-for-byte the same, so the current
passphrase still decrypts the V1.2 workbench. After a local decrypt, the gate
inserts 素材运营中心 from data/materials.json. Counts are rendered from that
snapshot; this script refuses the stale all-zero snapshot. The passphrase is
never read or written.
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


def rewrite_gate(html: str, materials: dict, script: str) -> str:
    html = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", "", html, count=1, flags=re.S)
    token = str(materials["version_label"]).split()[0]
    title = f"丰匠 AI 经营工作台 · {token} 预览入口"
    html = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", html, count=1, flags=re.S)
    subtitle = (
        f"{materials['version_label']} · 页面更新 {materials['page_updated']}（北京时间，UTC+8）"
        f"<br>素材数据 {materials['snapshot_time']}（北京时间，UTC+8）"
        f"<br>{materials['preview_banner']}"
        "<br>请输入访问口令后查看。此页不会真实派单或控制系统。"
    )
    html = re.sub(r'<p class="sub">.*?</p>', f'<p class="sub">{subtitle}</p>', html, count=1, flags=re.S)
    anchor = "const err=document.getElementById('err')"
    if anchor not in html:
        raise SystemExit("gate script anchor missing")
    html = html.replace(anchor, upgrade_block(materials, script) + anchor, 1)
    old_write = (
        "    const html=await unlock(document.getElementById('user').value.trim(),document.getElementById('pass').value,payload)\n"
        "    const doc=document.open('text/html')\n"
        "    doc.write(html)\n"
        "    doc.close()"
    )
    new_write = (
        "    const raw=await unlock(document.getElementById('user').value.trim(),document.getElementById('pass').value,payload)\n"
        "    const html=(window.FJOS_UPGRADE_V13?window.FJOS_UPGRADE_V13(raw,window.FJOS_MATERIALS):raw)\n"
        "    const doc=document.open('text/html')\n"
        "    doc.write(html)\n"
        "    doc.close()"
    )
    if old_write in html:
        html = html.replace(old_write, new_write, 1)
    elif new_write not in html:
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
    data = json.loads(path.read_text(encoding="utf-8"))
    ct = data["ct"]
    if hashlib.sha256(ct.encode("ascii")).hexdigest() != CT_SHA256:
        raise SystemExit("payload ciphertext changed before metadata update")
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
        "layout: 素材运营中心设计稿与工作台 V0.2 原型，仅版式；数量来自本快照\n"
        "gate: existing PBKDF2-SHA256 / AES-256-GCM ciphertext kept; module is inserted after local decrypt\n"
    )
    (ROOT / "VERSION.txt").write_text(text, encoding="utf-8")


def main() -> int:
    materials = load_materials()
    script = (ROOT / "scripts" / "fjos_v13_upgrade.js").read_text(encoding="utf-8")
    if "</script>" in script.lower():
        raise SystemExit("upgrade script cannot contain a script end tag")
    html = rewrite_gate((ROOT / "index.html").read_text(encoding="utf-8"), materials, script)
    assert_safe(script, "upgrade script")
    assert_safe(json.dumps(materials, ensure_ascii=False), "materials.json")
    payload = json.loads((ROOT / "payload.json").read_text(encoding="utf-8"))
    if hashlib.sha256(payload["ct"].encode("ascii")).hexdigest() != CT_SHA256:
        raise SystemExit("refusing to build: ciphertext hash drifted")
    if payload["ct"] not in html:
        raise SystemExit("index.html no longer contains the original ciphertext")
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    rewrite_payload(materials)
    write_version(materials)
    print(f"built {materials['version_label']}")
    print(f"page_updated {materials['page_updated']} Asia/Shanghai")
    print(f"data_snapshot {materials['snapshot_time']}")
    print(f"payload ct unchanged {CT_SHA256}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
