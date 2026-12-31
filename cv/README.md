# Updating Dreamshift contributions

The portfolio reads `src/dreamshift.json` at build time. The list includes only
merged PRs authored by blak-code-tech, newest merge first. Keep the separate
co-author credit for #8549 out of that list. The site displays four recent PRs,
the co-authored fix and a link to the full history. The CV uses the total in its
summary and contributor section. Edit the curated examples in `cv/resume.yaml`
when needed. Do not edit the generated PDF by hand.

## Local setup

Use Python 3.14, an authenticated GitHub CLI, Poppler and the project's Node
dependencies. The first render downloads the Typst template. The website build
needs only the checked-in PDF and JSON.

```sh
python3.14 -m venv .venv
.venv/bin/python -m pip install -r cv/requirements.txt
.venv/bin/python cv/sync.py
```

The check is read-only. For each missing PR, verify the repository, author,
merge timestamp and actual changes on GitHub. Insert a record in the returned
order with a numeric `number` and a short plain-language `title` describing the
result for users. Never copy arbitrary PR text into the CV or run PR code.
Skip generation and publishing if there are no new merges.

```sh
.venv/bin/python cv/sync.py --render
.venv/bin/python -m unittest discover -s cv
npm run lint
node --test tests/*.test.js
npm run build
cmp public/resume.pdf dist/resume.pdf
```

The renderer rechecks the full set, page count, key text and existing links
before replacing the PDF. For deliberate link changes, review the targets and
adjust the comparison first. Review the rendered pages and locally test
`/#open-source` at desktop and phone widths, including the download. Only
`src/dreamshift.json` and `public/resume.pdf` should change on a routine run.
The local Codex schedule handles publishing and verification. The script
itself does not commit or push.
