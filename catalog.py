"""Shared navigation data. Only the reader adds cross-category shelves."""
import json
from pathlib import Path

DATA = json.loads(Path(__file__).with_name('catalog.json').read_text(encoding='utf8'))
SECTIONS = [s['id'] for s in DATA['sections']]
ALL = DATA['sections'] + DATA['shelves']
ROUTES = {f's{i}' for i in range(len(ALL))} | {'astrarium'}


def shelf_members(group, entries):
    members = group['members']
    if len(set(members)) != len(members):
        raise ValueError(f"{group['id']} で記事が重複しています")
    result = set(members)
    if group.get('prefix'):
        result.update(k for k in entries if k.startswith(group['prefix']))
    return result


def build_catalog(entries, anchors):
    ids = [s['id'] for s in ALL]
    if len(set(ids)) != len(ids):
        raise ValueError("分野 ID が重複しています")
    primary = set()
    for i, group in enumerate(ALL):
        key = group['id']

        def check(slug):
            page, _, part = slug.partition('/')
            if page not in entries or (part and part not in anchors[page]):
                raise ValueError(f"{key} の参照先を確認してください: {slug}")

        if not group.get('parent') and not isinstance(group.get('order'), int):
            raise ValueError(f"{key} の表示順がありません")
        for slug, _, _ in group['path']:
            check(slug)
        if group.get('parent'):
            if group['parent'] not in SECTIONS:
                raise ValueError(f"{key} の親分野がありません")
        else:
            check('Learning-Roadmap/' + key)
        if i >= len(SECTIONS):
            for slug in group['members']:
                check(slug)
            members = shelf_members(group, entries)
            if not members or (group.get('primary') and primary & members):
                raise ValueError(f"{key} の対象記事が空か、主分類が重複しています")
            if group.get('primary'):
                primary.update(members)
        else:
            members = {k for k, row in entries.items() if row['cat'] == i}
        seen = set()
        for _, articles in group.get('topics', []):
            for slug in articles.split():
                check(slug)
                if slug not in members:
                    raise ValueError(f"{key} の分野に属さない記事です: {slug}")
                if slug in seen:
                    raise ValueError(f"{key} で目的が重複しています: {slug}")
                seen.add(slug)
        lookup = group.get('lookup')
        if lookup:
            source = lookup['source']
            check(source + '/' + lookup['index'])
            if source not in members:
                raise ValueError(f"{key} の索引元を確認してください: {source}")
            seen.clear()
            for _, items in lookup['groups']:
                for name, *_ in items:
                    check(source + '/' + name)
                    if lookup.get('diagramPrefix'):
                        check(source + '/' + lookup['diagramPrefix'] + name)
                    if name in seen:
                        raise ValueError(f"{key} の索引が重複しています: {name}")
                    seen.add(name)
    source = '// Generated from catalog.json by build.py\n'
    for name, rows in DATA.items():
        source += f'const {name}=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n'
    return source.encode()
