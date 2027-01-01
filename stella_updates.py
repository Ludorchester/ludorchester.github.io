"""Build Stella's public feed or preview one Discord embed locally."""
import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib import error, request
from catalog import ROUTES

ROOT = Path(__file__).resolve().parent
SITE = 'https://ludorchester.github.io/'
FEED = ROOT / 'docs/updates.js'


def load_updates():
    items = json.loads((ROOT / 'updates.json').read_text(encoding='utf8'))
    targets = {row[0] for row in json.loads((ROOT / 'articles.json').read_text(encoding='utf8'))}
    targets.update(['Home', 'all', 'updates', 'editor', *ROUTES])
    seen = set()
    previous = datetime.date.max
    for item in items:
        key = item['id']
        date = datetime.date.fromisoformat(item['date'])
        if (key in seen or not re.fullmatch('[a-z][a-z0-9-]{0,62}', key)
                or date > previous or date.isoformat() != item['date']):
            raise ValueError(f'Check ID, date or newest-first order: {key}')
        previous = date
        seen.add(key)
        if (item['kind'] not in PALETTE
                or not isinstance(item['notify'], bool) or not 1 <= len(item['links']) <= 3):
            raise ValueError(f'Check kind, notify or links: {key}')
        for link in item['links']:
            if link['target'] not in targets:
                raise ValueError(f'Unknown destination in {key}')
        for text, limit in [(item['title'], 64), (item['summary'], 240),
                            *((link['label'], 48) for link in item['links'])]:
            if (not isinstance(text, str) or not 0 < len(text.strip()) <= limit
                    or '\n' in text or re.search(r'https?://|<@', text)):
                raise ValueError(f'Invalid text in {key}')
    return items


def feed_bytes(items):
    return ('const updates=' + json.dumps(items, ensure_ascii=False, indent=2) + ';\n').encode()


def build_updates():
    FEED.write_bytes(feed_bytes(load_updates()))


def markdown(text):
    return re.sub(r'([\\\[\]()\x60*_~|<>])', r'\\\1', text)


# Pair color with a text label so the category remains readable in either theme.
PALETTE = {
    'お知らせ': 0xE5BF7C,
    '新着記事': 0x72D3B5,
    '記事更新': 0x8FBFFF,
    '機能追加': 0xBEA0FF,
    '修正': 0xF2A18C,
}

RELEASE_IMAGES = {
    'stella-editor-launch': 'stella-editor.png',
    'stella-editor-submit': 'stella-editor.png',
    'astrarium-launch': 'astrarium.png',
}


def discord_summary(text):
    """Prefer a balanced phrase break over a one-word wrap on narrow screens."""
    result = []
    for line in re.split(r'(?<=。)', text):
        if not line:
            continue
        cuts = [i + 1 for i, ch in enumerate(line) if ch == '、' and 7 <= i < len(line) - 8]
        if len(line) > 20 and cuts:
            cut = min(cuts, key=lambda n: abs(len(line) - 2*n))
            line = line[:cut] + '\n' + line[cut:]
        result.append(markdown(line))
    return '\n'.join(result)


def payload(items):
    item = items[0]
    first, *related = item['links']
    lines = [discord_summary(item['summary']), '',
             f"**[{markdown(first['label'])}  →]({SITE}#{first['target']})**"]
    if related:
        references = [f"[{markdown(x['label'])}]({SITE}#{x['target']})" for x in related]
        lines.extend(['', '関連　' + '\n　　　'.join(references)])
    heading = '✦　' + item['kind']
    if len(items) > 1:
        heading = f'✦　更新まとめ（{len(items)}件）'
    if first['target'] == 'editor':
        lines = [line.replace(SITE + '#editor', SITE + 'editor/') for line in lines]
    release_image = RELEASE_IMAGES.get(item['id'])
    if release_image:
        heading = '✦　大型アップデート'
    embed = {
        'author': {'name': heading + '　·　' + item['date'].replace('-', '.')},
        'title': item['title'],
        'color': PALETTE[item['kind']] if len(items) == 1 else PALETTE['お知らせ'],
        'description': '\n'.join(lines),
    }
    if release_image:
        embed['image'] = {'url': SITE + 'images/' + release_image}
        embed['color'] = 0xF4CB81
    if len(items) > 1:
        rest = [f"{x['kind']}　[{markdown(x['title'])}]({SITE}#updates/{x['id']})"
                for x in items[1:4]]
        if len(items) > 4:
            rest.append(f'[ほか {len(items)-4} 件の更新を見る →]({SITE}#updates)')
        embed['fields'] = [{'name': 'そのほかの更新', 'value': '\n'.join(rest)}]
    return {'username': 'Stella', 'allowed_mentions': {'parse': []}, 'embeds': [embed]}


def pending(items, old):
    old_ids = {item['id'] for item in old}
    return [item for item in items if item['notify'] and item['id'] not in old_ids]


def wait_for_site(expected, sha):
    for attempt in range(30):
        try:
            with request.urlopen(SITE + f'updates.js?release={sha}&check={attempt}', timeout=8) as r:
                if r.status == 200 and r.read() == expected:
                    return
        except OSError:
            pass
        time.sleep(10)
    raise SystemExit('Public update feed did not match. Nothing sent.')


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def post(message):
    secret = os.environ.get('DISCORD_WEBHOOK_URL', '')
    if not re.fullmatch(r'https://discord\.com/api/webhooks/[0-9]+/[A-Za-z0-9._-]+', secret):
        raise SystemExit('Invalid Discord webhook configuration.')
    req = request.Request(secret + '?wait=true', data=json.dumps(message).encode(),
                          headers={'Content-Type': 'application/json', 'User-Agent': 'Stella/1.0'})
    try:
        with request.build_opener(NoRedirect).open(req, timeout=15) as r:
            if r.status != 200 or not json.load(r).get('id'):
                raise SystemExit('Discord did not confirm delivery. Check the channel.')
    except error.HTTPError as exc:
        # The request URL contains a secret. Do not log the exception or body.
        raise SystemExit(f'Discord HTTP {exc.code}. Check the channel before retrying.') from None
    except Exception:
        raise SystemExit('Delivery not confirmed. Check the channel before retrying.') from None
    print('Discord confirmed delivery.')


def publish(items):
    if (os.getenv('GITHUB_ACTIONS') != 'true' or os.getenv('GITHUB_EVENT_NAME') != 'push'
            or os.getenv('GITHUB_REF') != 'refs/heads/main'
            or os.getenv('GITHUB_REPOSITORY', '').lower() != 'ludorchester/ludorchester.github.io'
            or os.getenv('GITHUB_RUN_ATTEMPT') != '1'):
        raise SystemExit('Delivery requires an original main push from this repository.')
    before = os.environ['BEFORE_SHA']
    if not re.fullmatch('[a-f0-9]{40}', before) or not int(before, 16):
        raise SystemExit('Invalid previous commit. Nothing sent.')
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT)
    if not git('ls-tree', '--name-only', before, 'updates.json').strip():
        print('First installation. Existing news will not be sent.')
        return
    old = json.loads(git('show', before + ':updates.json'))
    fresh = pending(items, old)
    if not fresh:
        print('No new announcements selected.')
        return
    expected = feed_bytes(items)
    if FEED.read_bytes() != expected:
        raise SystemExit('Regenerate docs/updates.js first.')
    wait_for_site(expected, os.environ['GITHUB_SHA'])
    post(payload(fresh))


if __name__ == '__main__':
    data = load_updates()
    if sys.argv[1:] == ['--publish']:
        publish(data)
    elif not sys.argv[1:]:
        print(json.dumps(payload(data[:1]) if data else {}, ensure_ascii=False, indent=2))
    else:
        raise SystemExit('Run python stella_updates.py for a local preview.')
