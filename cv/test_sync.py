import unittest
from sync import missing, verified_merges


def pr(number, day):
    return {
        "number": number, "user": {"login": "blak-code-tech"}, "state": "closed",
        "html_url": f"https://github.com/dreamshiftdev/dreamshift/pull/{number}",
        "pull_request": {"merged_at": f"2026-12-{day}T12:00:00Z"},
    }


def page(*items, total=None):
    return {"total_count": len(items) if total is None else total,
            "incomplete_results": False, "items": list(items)}


class SyncTests(unittest.TestCase):
    def test_late_merge_and_repeat_run(self):
        pages = [page(pr(9, 15), total=2), page(pr(7, 20), total=2)]
        ids = verified_merges(pages)
        self.assertEqual(ids, [7, 9])
        existing = [{"number": 9, "title": "Older fix"}]
        self.assertEqual(missing(existing, ids), [7])
        self.assertEqual(missing([{"number": 7, "title": "New fix"}, *existing], ids), [])

    def test_invalid_credit_and_unmerged_pr(self):
        for item in (pr(8549, 12), dict(pr(1, 15), user={"login": "other"}),
                     dict(pr(2, 15), pull_request={"merged_at": None}),
                     dict(pr(3, 15), html_url="https://github.com/other/repo/pull/3")):
            with self.assertRaises(ValueError):
                verified_merges([page(item)])

    def test_incomplete_or_duplicate_search(self):
        item = pr(9, 15)
        for result in (page(), page(item, total=2), page(item, item),
                       dict(page(item), incomplete_results=True)):
            with self.assertRaises(ValueError):
                verified_merges([result])

    def test_invalid_records(self):
        a = {"number": 7, "title": "A"}
        b = {"number": 9, "title": "B"}
        for rows in ([a, a], [b, a], [dict(a, number=10)], [dict(a, title="<script>")]):
            with self.assertRaises(ValueError):
                missing(rows, [7, 9])
