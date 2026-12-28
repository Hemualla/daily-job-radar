> Historical record. See [current status](PROGRESS.md) and [current platform limits](TECHNICAL_LIMITATIONS.md) for superseding evidence.

# Phase 3 verification · 28 December 2026 IST

## Automated checks

From the repository root on Node 24 and Python 3.12 run

~~~sh
node build.cjs
node build.cjs --check
node --test test.cjs tests/*.test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python -m unittest experiments.test_probes
python tests/browser_profile.py
python -m experiments.matching.bench
python experiments/cloud_execution/capacity.py
python experiments/cloud_execution/capacity_1b.py
python experiments/employer_boards/registry.py ../career-ops
~~~

50 Node tests including the 40 previous checks and 10 Python unit tests passed. The additional standalone browser suite passed in headless Chromium 156, with Python Playwright 1.62 and ReportLab 4.4.9. The browser suite expects /usr/bin/chromium. These tools are development-only. The matching benchmark, both capacity models and the pinned registry recount completed. The count remains 60,225 boards and 58,491 normalized names. The previous employer pilot and live API smoke queries were not repeated.

## Labeled synthetic data

Exact comparisons on 14 development examples in tests/profile.test.cjs. The first run missed a diploma graduation year under an unfamiliar heading. After adding diploma recognition, the same examples produced the counts below. Examples include a B.Tech 2027 student, data engineering fresher, two AI projects, virtual and overlapping internships, experienced engineer, zero employment, multiple degrees, missing and conflicting dates, ambiguous skills, missing headings, international contact details and part-time work.

| Selected checks | Exact matches |
|---|---:|
| Name, contact, location and links | 9/9 |
| Education, missing values and conflicts | 18/18 |
| Skill identity and normalization | 15/15 |
| Project structure, domain and outcomes | 8/8 |
| Duration and overlap calculations | 9/9 |
| Internship fields | 4/4 |
| Work fields | 3/3 |
| Certificates | 4/4 |
| Achievements | 1/1 |
| **Development set** | **71/71** |

A separate ten-example challenge gave **8/10** exact fields. An abbreviated May ’27 was missed, as was the employer in a standalone job sentence without an employment heading. Preserve both as manual review cases. These selected assertions include absences and counts. Neither result estimates real-world résumé accuracy, recall or false-positive rates. The fixtures are synthetic, intentionally small and developer-authored.

Overlapping internships counted eight distinct months and zero full-time months. Two overlapping full-time jobs counted 48 months through December 2026. A three-month virtual placement contributed only internship time. Year-only ranges added no precise months. No scoring changes.

## Browser and Google boundaries

The generated HTML ran locally with network routes blocked and a simulated Google bridge. Tests read a two-page, two-column text PDF, a DOCX table with Unicode, bullet and hyperlink, and UTF-8 text. Tested rejection of a graphics-only PDF without text, encrypted PDF, malformed DOCX, malformed UTF-8, empty, oversized, mismatched and unsupported files. The graphics fixture exercises missing text, not OCR. HTML-looking project content stayed inert. Navigation, required confirmation, mock save and all eleven steps at 390 px passed.

Sheet doubles verified version changes, concurrent revision rejection, a failed write, preservation of the earlier version, rollback, reset, formula prefixing, data isolation, legacy preview, opt-in mapping and the fallback form. The pilot rejected existing content and blocked production setup. No Phase 3 live Google execution occurred. Google's editor, real modal sandbox and blob worker permissions, project-wide consent and Apps Script limits remain to be checked with [the isolated pilot](INSTALLATION.md).
