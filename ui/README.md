# @paperclipai/ui

Published static assets for the Paperclip board UI.

## What gets published

The npm package contains the production build under `dist/`. It does not ship the UI source tree or workspace-only dependencies.

## Storybook

Storybook config, stories, and fixtures live under `ui/storybook/`.

```sh
pnpm --filter @paperclipai/ui storybook
pnpm --filter @paperclipai/ui build-storybook
```

## Typical use

Install the package, then serve or copy the built files from `node_modules/@paperclipai/ui/dist`.

## Editor dependency identity

Keep the root and workspace overrides for `@codemirror/state`,
`@codemirror/view`, and `@lezer/common` aligned. CodeMirror requires shared
extension identity, while Lezer parsers and syntax highlighters require shared
`NodeProp` IDs. Multiple Lezer copies can crash code-block highlighting with
`tags is not iterable`. `src/lib/codemirror-single-instance.test.ts` checks the
installed dependency graph and highlights sample code through the editor's real
language dependencies. GitHub Actions owns regeneration of `pnpm-lock.yaml`.

## Interface languages

The board supports English (`en`) and Simplified Chinese (`zh-CN`). The account
menu, profile settings and sign-in page share the same selector. Browser default
uses the first supported entry in `navigator.languages`; Chinese variants use
Simplified Chinese, and an unsupported language falls back to English. Explicit
choices use the site-local `paperclip.language` storage key. The preference is
shared across companies and tabs in this browser; it is not an account setting.

Add interface text to both `src/i18n/locales/en.json` and `zh-CN.json`, and read it
with the existing `useTranslation` hook. `common` contains shared vocabulary;
`messages` contains stable source-message keys. English remains the runtime
fallback, while resource tests require both languages to contain the same keys
and interpolation parameters. Other language files remain inactive until they
are explicitly registered in `src/i18n/locales.ts` with complete translations.

Only translate presentation. Keep status values, IDs, paths, commands, model and
provider names, user content, agent replies, logs and third-party diagnostics in
their original form. Source-owned option and breadcrumb labels may carry a
`labelKey`; use `localizedLabel` or `breadcrumbLabel` to display them while
retaining the original `label` for existing identity and navigation semantics.
Never infer a translation key from a user's name or the text of a response.

Language changes must update mounted text without remounting forms, clearing
query data or submitting edits. Include the translation function in memo/effect
dependencies when their result contains translated copy. Prefer complete
sentences with interpolation over joining translated fragments.

The initial long-form Chinese message draft was generated locally with Argos
Translate's English-to-Chinese 1.9 model; common product terminology was authored
separately. The model and its Python runtime are development tools only and are
not application dependencies. Review wording when editing these messages;
structural resource tests do not establish editorial translation quality.

Run the locale, source-key and language-selector tests with the UI Vitest
configuration, followed by affected component tests, UI typecheck and build.
