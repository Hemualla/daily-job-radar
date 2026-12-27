# Browser résumé extraction

| Choice | Decision |
|---|---|
| PDF.js | Pinned 4.10.38 main and worker, locally bundled. Read text coordinates and HTTPS annotations. No evaluation of PDF scripts, XFA or font loading. |
| Mammoth.js | Useful for formatted Word conversion. The wizard needs text only. Native decompression and XML avoid a second library and avoid rendering converted HTML. |
| Native browser | UTF-8 TextDecoder, DecompressionStream, DOMParser and Blob modules. No library CDN. |
| Apps Script and Drive conversion | Apps Script lacks native PDF text layout. Drive conversion would require document upload, additional permissions and cleanup. Excluded. |
| OCR | Unsupported. Use an independently transcribed copy or paste text. |

Accept .pdf, .docx and .txt with matching signatures or valid UTF-8. Nonempty files up to 3,000,000 bytes. Up to 60,000 text characters, 4,000 per line and 12 PDF pages. PDF pages with more than 3,000 fragments are rejected. The parser looks for a clear vertical gap and aligned columns. Layouts with spanning headings, mixed reading order, text outlines or unusual fonts can scramble or omit text. Individual HTTPS annotations may appear at page end.

DOCX reads central directory entries and only main text, selected headers/footers and document link relationships. Up to 500 entries, eight selected parts and 2 MB per expanded XML part. Stored or raw DEFLATE only. Reject encrypted entries and DTD/entity declarations. No HTML rendering, macro execution or external relationship fetch. Paragraphs inside tables are linearized. Formatting, nested tables and hyperlink placement can lose context. No legacy .doc, password support or OCR. Modern browser APIs and blob modules are required. If blocked, paste plain text.

Headings match a finite vocabulary after case and punctuation normalization. Blank lines, labels, ranges and separators help segment records. Section-free degrees and dictionary hits have limited fallback. Contact patterns, education markers, dates, project lines and quantitative phrases supply candidate facts. Low-confidence domain tags count distinct term matches. They do not establish work experience. Short excerpts and original values accompany proposed fields. Resolve conflicts manually. Confidence is a heuristic label, never a probability.

Month counts use inclusive calendar-month sets by category. Ranges accept Jan 2024, 2024-01, 01/2024 and Present or Current using the server IST month. Year-only ranges remain visible but add no exact months. Missing, reversed and future intervals are excluded. Internships including virtual placements stay separate from full-time employment. Projects, part-time and other work each have their own totals. The preview includes proposals. Verified totals require confirmed dates and work type. No inferred professional tenure from skill mentions.
