# Profile schema 1

The canonical field lists live in RADAR_FIELDS and RADAR_PREFS in Knowledge. The JSON export contains the working object. Version numbers and pointers belong to the private installation.

| Key | Shape and semantics |
|---|---|
| schema | Integer 1. Unknown schema versions are rejected. |
| personal | Optional full and preferred name, contact information, location, professional links and summary |
| education[] | Degree, specialization, institution, campus, university, years, completion and certificate dates, grades, scale, backlogs and status |
| work[], internships[] | Organization, title, type, range, duration, responsibilities, technologies, outcomes and internship contributions |
| skills[] | Canonical or custom name and category |
| projects[] | Title, description, problem, technologies, primary and secondary domains, role categories, responsibilities, outcomes, repository, demo and dates |
| certifications[], achievements[] | Name, issuer and dates or type and supporting details |
| preferences | Up to 28 named value and rule pairs. Empty entries omitted. Amounts use a separate currency. |
| domains[] | Up to 60 entries with name, keywords, excluded keywords, priority, interest and enabled state |
| useForDiscovery | Explicit activation flag. Always false for the isolated pilot. |

A record's underscore map associates fields with original, evidence, source, confidence, verified and reviewed. An absent key means missing information. Evidence is at most 240 characters. Numeric times are computed separately from confirmed ranges. Up to 200 records per section, 1,800 characters per ordinary value and 240,000 serialized profile characters. Unknown properties are dropped. Imported metadata is user-provided and requires review. The profile stores no original file.
