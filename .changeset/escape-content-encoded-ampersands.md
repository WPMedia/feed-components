---
"@wpmedia/feeds-content-elements": patch
---

Escape bare `&` characters in generated body HTML (such as resizer image `src` query parameters in RSS `content:encoded`) so the output is valid HTML. Existing entities are not double-escaped.
