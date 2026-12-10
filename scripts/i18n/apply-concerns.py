#!/usr/bin/env python3
"""Apply accepted reviewer concerns (search-and-replace) to a German overlay or MDX file.

usage: apply-concerns.py <concerns.jsonl> <target file> [rejected-id ...]

For a JSON overlay, each concern is applied only inside its item (`item` id), and inside the
field `field` when that path resolves (e.g. options[2].text, pairs[3].target); the German text
must occur exactly once there. For MDX the whole file is searched, and the text must occur once.
"""
import json, re, sys, pathlib

def resolve(obj, path):
    """Parent container and key for a path like options[2].text, or None."""
    parts = [p for p in re.split(r'\.|\[(\d+)\]', path) if p]
    cur = obj
    for p in parts[:-1]:
        key = int(p) if p.isdigit() else p
        try: cur = cur[key]
        except (KeyError, IndexError, TypeError): return None
    last = parts[-1]
    key = int(last) if last.isdigit() else last
    try:
        cur[key]
        return cur, key
    except (KeyError, IndexError, TypeError):
        return None

def apply_in(value, g, s):
    """Replace g with s inside every string leaf of value; returns (new value, count)."""
    if isinstance(value, str): return value.replace(g, s), value.count(g)
    if isinstance(value, list):
        out, n = [], 0
        for v in value:
            nv, k = apply_in(v, g, s); out.append(nv); n += k
        return out, n
    if isinstance(value, dict):
        out, n = {}, 0
        for k, v in value.items():
            if k in ('id', 'srcHash'): out[k] = v; continue
            nv, c = apply_in(v, g, s); out[k] = nv; n += c
        return out, n
    return value, 0

concerns_file, target, *rejected = sys.argv[1:]
path = pathlib.Path(target)
concerns = [json.loads(l) for l in open(concerns_file) if l.strip()]
problems = 0
if target.endswith('.json'):
    data = json.loads(path.read_text())
    overlays = data if isinstance(data, list) else [data]  # drill decks and sims hold one overlay
    by_id = {o['id']: o for o in overlays}
    for c in concerns:
        if c['id'] in rejected: continue
        item = by_id.get(c['item']) or (overlays[0] if len(overlays) == 1 else None)
        if item is None: print(f"SKIP {c['id']}: no item {c['item']}"); problems += 1; continue
        hit = resolve(item, c.get('field', '')) if c.get('field') else None
        if hit:
            parent, key = hit
            new, n = apply_in(parent[key], c['german'], c['suggested'])
            if n == 1: parent[key] = new; continue
        new, n = apply_in(item, c['german'], c['suggested'])
        if n != 1: print(f"SKIP {c['id']}: found {n} times in {c['item']}"); problems += 1; continue
        item.clear(); item.update(new)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
else:
    text = path.read_text()
    for c in concerns:
        if c['id'] in rejected: continue
        n = text.count(c['german'])
        if n != 1: print(f"SKIP {c['id']}: found {n} times"); problems += 1; continue
        text = text.replace(c['german'], c['suggested'])
    path.write_text(text)
print(f"{target}: applied, {problems} skipped")
