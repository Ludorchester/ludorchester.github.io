"""Offline checks only. No real Discord or Pages access."""
import json
import unittest
from unittest.mock import MagicMock, patch
import stella_updates as news


class UpdatesTest(unittest.TestCase):
    def setUp(self):
        self.item = dict(id='sample', notify=True, title='見出し', date='2026-01-01',
                         kind='新着記事', summary='説明。', links=[dict(label='記事', target='Start-Here')])
        self.env = dict(GITHUB_ACTIONS='true', GITHUB_REPOSITORY='Ludorchester/ludorchester.github.io',
                        GITHUB_REF='refs/heads/main', GITHUB_RUN_ATTEMPT='1',
                        GITHUB_EVENT_NAME='push', BEFORE_SHA='a' * 40, GITHUB_SHA='b' * 40)

    def test_build(self):
        self.assertEqual(news.FEED.read_bytes(), news.feed_bytes(news.load_updates()))

    def test_review_and_edits(self):
        old = [dict(self.item, notify=False)]
        self.assertEqual([], news.pending([dict(self.item, title='訂正')], old))
        self.assertEqual([], news.pending([dict(self.item, notify=False)], []))

    def test_new_only(self):
        items = [dict(self.item, id=f'post-{i}') for i in range(6)]
        payload = news.payload(items)
        self.assertEqual(payload['allowed_mentions'], {'parse': []})
        self.assertIn('ほか 2 件', payload['embeds'][0]['fields'][0]['value'])
        self.assertEqual(items[:1], news.pending(items, items[1:]))

    def test_primary_destination_once(self):
        embed = news.payload([self.item])['embeds'][0]
        self.assertNotIn('url', embed)
        self.assertNotIn('関連', embed['description'])
        self.assertEqual(embed['description'].count('#Start-Here'), 1)
        self.assertIn('**[記事', embed['description'])
        self.assertIn('2026.01.01', embed['author']['name'])

    def test_editor_launch(self):
        links = [dict(label='書き始める', target='editor')]
        launch = dict(self.item, id='stella-editor-launch', links=links)
        embed = news.payload([launch])['embeds'][0]
        self.assertIn(news.SITE + 'editor/', embed['description'])
        self.assertIn('大型アップデート', embed['author']['name'])
        self.assertEqual(embed['image']['url'], news.SITE + 'images/stella-editor.png')
        self.assertNotIn('image', news.payload([dict(launch, id='other')])['embeds'][0])

    def test_editor_submit(self):
        item = dict(self.item, id='stella-editor-submit', links=[dict(label='書く', target='editor')])
        embed = news.payload([item])['embeds'][0]
        self.assertIn('大型アップデート', embed['author']['name'])
        self.assertIn(news.SITE + 'editor/', embed['description'])
        self.assertEqual(embed['image']['url'], news.SITE + 'images/stella-editor.png')

    def test_astrarium_launch(self):
        item = dict(self.item, id='astrarium-launch', kind='機能追加',
                    links=[dict(label='星図を開く', target='astrarium')])
        payload = news.payload([item])
        embed, = payload['embeds']
        self.assertIn('大型アップデート', embed['author']['name'])
        self.assertIn(news.SITE + '#astrarium', embed['description'])
        self.assertEqual(embed['image']['url'], news.SITE + 'images/astrarium.png')
        self.assertTrue((news.ROOT / 'docs/images/astrarium.png').is_file())
        self.assertEqual(payload['allowed_mentions']['parse'], [])
        self.assertNotIn('image', news.payload([dict(item, id='other')])['embeds'][0])

    def test_related_and_category(self):
        links = self.item['links'] + [dict(label='使い方', target='Home')]
        item = dict(self.item, links=links, summary='一文目です。二文目です。')
        self.assertEqual(len(set(news.PALETTE.values())), 5)
        for kind, color in news.PALETTE.items():
            embed = news.payload([dict(item, kind=kind)])['embeds'][0]
            self.assertEqual(embed['color'], color)
            self.assertIn(kind, embed['author']['name'])
            self.assertIn('。\n二文目', embed['description'])
            self.assertIn('関連　[使い方]', embed['description'])
            self.assertLess(embed['description'].index('#Start-Here'), embed['description'].index('#Home'))

    def test_batched_heading(self):
        second = dict(self.item, kind='修正', id='fix')
        embed = news.payload([self.item, second])['embeds'][0]
        self.assertIn('更新まとめ（2件）', embed['author']['name'])
        self.assertIn('修正　[', embed['fields'][0]['value'])
        self.assertIn('#updates/fix', embed['fields'][0]['value'])

    def test_summary_lines(self):
        text = 'ゲーム開発の6つの担当から、最初に読む記事を選べます。'
        self.assertEqual(news.discord_summary(text), text.replace('、', '、\n'))
        self.assertEqual(news.discord_summary('短く、簡潔に。'), '短く、簡潔に。')

    def test_no_retry(self):
        with patch.dict(news.os.environ, dict(self.env, GITHUB_RUN_ATTEMPT='2')):
            with self.assertRaises(SystemExit):
                news.publish([self.item])

    @patch.object(news, 'post')
    @patch.object(news, 'wait_for_site')
    @patch.object(news.Path, 'read_bytes')
    @patch.object(news.subprocess, 'check_output')
    def test_install_and_publication(self, git, read, wait, post):
        with patch.dict(news.os.environ, self.env):
            git.return_value = b''
            news.publish([self.item])
            post.assert_not_called()
            read.return_value = news.feed_bytes([self.item])
            git.side_effect = [b'updates.json', b'[]'] * 2
            wait.side_effect = SystemExit('unpublished')
            with self.assertRaises(SystemExit):
                news.publish([self.item])
            post.assert_not_called()
            wait.side_effect = None
            news.publish([self.item])
            post.assert_called_once_with(news.payload([self.item]))

    @patch.object(news.request, 'build_opener')
    def test_mock_delivery(self, make):
        response = MagicMock(status=200)
        response.read.return_value = b'{"id":"example"}'
        make.return_value.open.return_value.__enter__.return_value = response
        with patch.dict(news.os.environ, DISCORD_WEBHOOK_URL='https://discord.com/api/webhooks/1/mock'):
            news.post(news.payload([self.item]))
        req = make.return_value.open.call_args.args[0]
        self.assertTrue(req.full_url.endswith('?wait=true'))
        self.assertEqual(json.loads(req.data)['allowed_mentions']['parse'], [])

    @patch.object(news.time, 'sleep')
    @patch.object(news.request, 'urlopen')
    def test_wait_for_latest(self, get, sleep):
        response = MagicMock(status=200)
        response.read.side_effect = [b'old', b'published']
        get.return_value.__enter__.return_value = response
        news.wait_for_site(b'published', 'a' * 40)
        self.assertNotEqual(get.call_args_list[0].args[0], get.call_args_list[1].args[0])
        sleep.assert_called_once()

    @patch.object(news.request, 'build_opener')
    def test_private_error(self, make):
        url = 'https://discord.com/api/webhooks/1/test-only'
        make.return_value.open.side_effect = news.error.HTTPError(url, 403, url, {}, None)
        with patch.dict(news.os.environ, DISCORD_WEBHOOK_URL=url):
            with self.assertRaises(SystemExit) as ctx:
                news.post(news.payload([self.item]))
        self.assertIn('403', str(ctx.exception))
        self.assertNotIn(url, str(ctx.exception))

    def test_scenario_destination(self):
        items = [dict(self.item, links=[dict(label='シナリオ', target='s8')])]
        with patch.object(news.Path, 'read_text', side_effect=[json.dumps(items), '[]']):
            self.assertEqual(news.load_updates(), items)
        self.assertIn('#s8', news.payload(items)['embeds'][0]['description'])

    def test_invalid_input(self):
        for items in ([self.item] * 2, [dict(self.item, links=[dict(label='x', target='missing')])]):
            with patch.object(news.Path, 'read_text', side_effect=[json.dumps(items), '[["Start-Here","Guide","common"]]']):
                with self.assertRaises(ValueError):
                    news.load_updates()


if __name__ == '__main__':
    unittest.main()
