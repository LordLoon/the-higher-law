---
title: "Draft Pages"
description: "Every hidden draft page in the vault. Updates itself in Obsidian."
hidden: true
publish: false
draft: true
---

Every page with `draft: true`. These are hidden from the website. This list updates itself in Obsidian; set a page's `draft` to `false` to publish it.

```base
filters:
  and:
    - draft == true
    - file.ext == "md"
views:
  - type: table
    name: Draft pages
    order:
      - file.name
      - file.folder
      - type
      - knowledge
      - player_approved
    sort:
      - property: file.folder
        direction: ASC
      - property: file.name
        direction: ASC
```
