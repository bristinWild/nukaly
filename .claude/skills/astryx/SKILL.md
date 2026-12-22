---
name: "astryx"
description: "Use Astryx, Meta's open-source React design system, when building or changing UI, picking components, layout, styling or theming, or when a project uses @astryxdesign packages."
---

# Astryx

Astryx is an open-source design system and UI library (React 19+, StyleX under the hood, 150+ accessible components, seven themes, a CLI). Docs: https://astryx.atmeta.com/docs/getting-started

Use it when you build or change UI, pick components, or style or theme an app.

## Setup

Its docs, components, templates and themes are all reachable through the `astryx` command. Before using it, check it exists with `astryx --version`. If it is not found, run `npm i -g @astryxdesign/cli` first (in a sandbox, install it there; if npm is unavailable, say so and fall back to the docs site above).

Inside a project that has its own Astryx text (an `astryx-project` skill, or an Astryx block in AGENTS.md or CLAUDE.md), follow that text: it knows the project's version and setup. In a project, the project's version of Astryx answers automatically.

To build UI, work in a project folder (create one if there is none). In a new project, add `@astryxdesign/core` and `@astryxdesign/cli` (plus a theme such as `@astryxdesign/theme-neutral` and `@stylexjs/stylex`). In an existing app that doesn't use Astryx, keep its current UI stack unless the user asks for Astryx, and then add both. To a project that already has `@astryxdesign/core`, add `@astryxdesign/cli` at the same version, pinned exactly when Core is (no `^` or `~`). In a project that has or adds Astryx, run `astryx init` and follow the agent docs it writes.

## Finding things

To make a page, run `astryx build "<what the page is for>"` first, as the workflow below says. For anything else, start with `astryx search '<what you need>'`. Then read `astryx component <Name>` or `astryx docs <topic>`, not the package's files.

## Workflow: start every page from a template, never from scratch

1. `astryx build "<idea>"` names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` scaffolds it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example for a part it lacks.

Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.

## Before delivering

Re-read each file; replace any raw `<div>`/`<span>`, imported .css/@apply, or hardcoded #hex/px with the Astryx component or a token. Then build the project and deliver that build, not a description of it.