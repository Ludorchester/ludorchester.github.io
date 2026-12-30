"""Regression checks for the reader, the published guide links and Git lessons."""
import json
import re
import unittest
from pathlib import Path

from catalog import ALL, ROUTES, SECTIONS, build_catalog, shelf_members

ROOT = Path(__file__).resolve().parent


class CatalogTests(unittest.TestCase):
    def setUp(self):
        rows = json.loads((ROOT / 'articles.json').read_text(encoding='utf8'))
        self.entries = {slug: {'cat': SECTIONS.index(cat)} for slug, _, cat in rows}
        self.bodies = {slug: (ROOT / 'articles' / f'{slug}.html').read_text(encoding='utf8')
                       for slug in self.entries}
        self.anchors = {slug: set(re.findall(r'<a name="([^"]+)"', body))
                        for slug, body in self.bodies.items()}

    def test_published_routes_and_editor_order(self):
        self.assertEqual(SECTIONS, 'common design engineering art sound projects planning tools scenario'.split())
        self.assertEqual([s['id'] for s in ALL[9:12]], ['git', 'unity', 'unreal'])
        self.assertIn('s11', ROUTES)
        self.assertEqual(build_catalog(self.entries, self.anchors),
                         (ROOT / 'docs/sections.js').read_text(encoding='utf8').encode())

    def test_new_articles_follow_their_prefix(self):
        for group, slug in zip(ALL[9:12], ['Git-Example', 'Unity-Example', 'Unreal-Example']):
            entries = dict(self.entries, **{slug: {'cat': 2}})
            members = shelf_members(group, entries)
            self.assertEqual(members - shelf_members(group, self.entries), {slug})
            self.assertNotIn('Example-Other', members)

    def test_shared_article_does_not_change_ownership(self):
        self.assertIn('Unity-Audio', shelf_members(ALL[10], self.entries))
        self.assertEqual(self.entries['Unity-Audio']['cat'], SECTIONS.index('sound'))

    def test_shortcuts_are_complete_and_explanations_come_first(self):
        lookup = ALL[9]['lookup']
        source = self.bodies[lookup['source']]
        actions = {item[0] for _, items in lookup['groups'] for item in items}
        self.assertTrue({'push', 'pull', 'fetch', 'add', 'commit', 'merge', 'cherry-pick', 'stash'} <= actions)
        self.assertEqual(set(re.findall(r'<summary><a name="([a-z-]+)"', source)), actions)
        for slug in ('GitHub-SourceTree', 'Team-First-PR', 'Git-Recovery'):
            examples = re.findall(r'<summary><a name="([a-z-]+)"(.*?)</details>', self.bodies[slug], re.S)
            self.assertTrue(examples)
            for name, content in examples:
                self.assertIn(name, actions)
                self.assertLess(content.index('<p>'), content.index('<figure'))
                self.assertTrue(content.strip().endswith('</figure>'))

    def test_broken_anchor_blocks_publication(self):
        self.anchors['GitHub-SourceTree'].discard('pull')
        with self.assertRaisesRegex(ValueError, 'GitHub-SourceTree/pull'):
            build_catalog(self.entries, self.anchors)


if __name__ == '__main__':
    unittest.main()
