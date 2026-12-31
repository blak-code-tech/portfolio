"""Check authored Dreamshift merges and render the portfolio CV from verified data."""

import argparse
import json
import re
import subprocess
import tempfile
from datetime import date
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
REPO = "dreamshiftdev/dreamshift"
AUTHOR = "blak-code-tech"
DATA = ROOT / "src/dreamshift.json"
PDF = ROOT / "public/resume.pdf"


def run(*args, cwd=ROOT):
    return subprocess.check_output(args, cwd=cwd, text=True, timeout=90)


def verified_merges(pages):
    """Fail closed on partial results, pagination drift, or unexpected identity."""
    if not pages or not pages[0]["total_count"]:
        raise ValueError("Missing Dreamshift search results")
    expected = pages[0]["total_count"]
    found = {}
    for page in pages:
        if page["incomplete_results"] or page["total_count"] != expected:
            raise ValueError("Incomplete GitHub search. Retry later.")
        for item in page["items"]:
            number = item["number"]
            merged = item["pull_request"]["merged_at"]
            if (not merged or item["state"] != "closed" or item["user"]["login"] != AUTHOR
                    or item["html_url"] != f"https://github.com/{REPO}/pull/{number}"
                    or number in found or number == 8549):
                raise ValueError(f"Unexpected PR {number}. Check authorship and merge status.")
            found[number] = merged
    if len(found) != expected:
        raise ValueError("GitHub did not return every merge")
    return sorted(found, key=lambda n: (found[n], n), reverse=True)


def missing(records, verified):
    ids = []
    for record in records:
        title = record["title"]
        number = record["number"]
        if (set(record) != {"number", "title"} or type(number) is not int
                or not 1 <= len(title) <= 96 or not title.isprintable()
                or title != title.strip() or re.search(r"[<>]|https?://", title, re.I)):
            raise ValueError(f"Invalid contribution entry for {number}")
        ids.append(number)
    known = set(ids)
    if ids != [n for n in verified if n in known]:
        raise ValueError("Expected verified, unique PRs in descending merge order")
    return [n for n in verified if n not in known]


def render(count, today):
    template = (ROOT / "cv/resume.yaml").read_text()
    if template.count("{{count}}") != 2 or template.count("{{date}}") != 1:
        raise ValueError("Check the CV template placeholders")
    source = template.replace("{{count}}", str(count)).replace("{{date}}", today.isoformat())
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        (folder / "cv.yaml").write_text(source)
        run(ROOT / ".venv/bin/rendercv", "render", "cv.yaml", "-nomd", "-nohtml", "-nopng", cwd=tmp)
        result = folder / "rendercv_output/Daniel_Otoo_CV.pdf"
        pages = run("pdftotext", result, "-").split("\f")
        normalized = [" ".join(page.split()) for page in pages if page.strip()]
        if (len(normalized) != 3 or f"{count} merged pull requests in Dreamshift" not in normalized[0]
                or f"Authored {count} merged pull requests" not in normalized[2]
                or "co-author credit" not in normalized[2] or "Valley View University" not in normalized[2]):
            raise ValueError("Unexpected CV text or page count")
        def links(path):
            return [line.split()[-1] for line in run("pdfinfo", "-url", path).splitlines()[1:]]
        if links(result) != links(PDF):
            raise ValueError("CV links changed. Review before replacing.")
        return result.read_bytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", action="store_true", help="Rebuild only after all merges are recorded")
    args = parser.parse_args()
    query = urlencode({"q": f"repo:{REPO} is:pr is:merged author:{AUTHOR}", "per_page": 100})
    pages = json.loads(run("gh", "api", "--hostname", "github.com", "--paginate", "--slurp",
                           f"search/issues?{query}"))
    verified = verified_merges(pages)
    pending = missing(json.loads(DATA.read_text()), verified)
    print(json.dumps({"mergedNewestFirst": verified, "missing": pending}))
    if args.render:
        if pending:
            raise SystemExit("Review and record each missing PR before rendering.")
        pdf = render(len(verified), date.today())
        if pdf != PDF.read_bytes():
            with tempfile.NamedTemporaryFile(dir=PDF.parent, delete=False) as out:
                out.write(pdf)
            staged = Path(out.name)
            staged.chmod(0o644)
            staged.replace(PDF)


if __name__ == "__main__":
    main()
