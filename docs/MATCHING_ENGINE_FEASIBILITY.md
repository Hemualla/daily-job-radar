# Matching · 27 December 2026

Run python -m experiments.matching.bench. CPython 3.12.14 standard library, four synthetic graduate profiles and ten short synthetic role/skill strings. Expected best jobs at indices 0–3 respectively. First maximum wins ties. Seven timed blocks, each 100 × 40 comparisons. Median normalized wall time excludes tokenization and document frequencies. Peak tracemalloc bytes for one ranking pass after initialization exclude interpreter and prepared corpus. No personal data, AI, network or paid inference.

| Method | Top one correct /4 | ms/1k pairs | Peak bytes | Tradeoff |
|---|---:|---:|---:|---|
| Early title flag | 1 | 0.344 | 952 | Cheap, ties across domains |
| Exact keyword | 2 | 0.264 | 1256 | Fast, vocabulary brittle |
| Weighted skills | 2 | 0.440 | 1528 | Explainable, weight tuning |
| TF-IDF cosine | 2 | 2.210 | 1144 | Sparse term vectors and length normalization need corpus statistics |
| BM25 | 2 | 2.277 | 1040 | Saturation and length adjustment help longer descriptions, sensitive to corpus |
| Senior exclusion + weights | 4 | 0.413 | 1048 | Simple rule resolved two senior distractors |

Labels and vocabulary deliberately simple, no train/test split. No general accuracy, memory, fairness or Apps Script runtime conclusions. All six have zero extra dependencies and low JS port cost except maintaining corpus statistics for retrieval methods. Cosine compares direction and can also operate on embeddings.

| Untested alternative | Quality expectation | Resource, deployment and privacy |
|---|---|---|
| Curated synonyms and phrase boundaries | Better aliases and multiword terms | Small JS map, linear scan, local, low maintenance with tests |
| Character n-grams | Typos, more false overlaps | Larger sparse index, moderate CPU, local |
| Lightweight word embeddings | Related terms, weak negation and numeric rules | Model vocabulary and vector RAM, moderate CPU, verify license, avoid Apps Script |
| Sentence Transformers | Paraphrases, still poor as hard eligibility judge | Model plus runtime often tens to hundreds of MB or more, high cold start and CPU. Needs verified host and model license. No downloads or benchmark. |

Use scoped eligibility rules, uncertainty labels and evidence-backed weighted terms first. Review alternatives manually, keep mandatory and preferred requirements separate. Consider lexical retrieval only after benchmarking realistic synthetic Indian job descriptions and held-out labels. Never send personal résumés to a model without explicit permission.
