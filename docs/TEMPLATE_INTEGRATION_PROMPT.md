# Navbar and Side Ray integration prompt

Work in the shared `isu-template` repository on both `isu-navbar-template` and
`isu-side-ray-template`. Keep the design system repository read-only. Report in Turkish.
Read the repository instructions, PLAN.md, docs/DESIGN-SYSTEM-FOLLOWUP.md and both
READMEs. Inspect Git status and preserve existing edits. Compare both applications
before proposing the migration plan. Wait for approval before editing.

## Confirm the package

The initial templates pin 3.5.0. The target is 3.7.0. Verify the approved
version with `npm view isu-design-system@3.7.0 version` and inspect its published
exports, declarations and agent guide. If unavailable, report the blocker and
stop before changing dependencies. Use the official npm release only.
Pin it exactly in both templates, update lockfiles and keep JS, CSS and assets on
the same version. Preserve the existing build.mjs workflow and a single ISU bundle.

## Migrate only confirmed workarounds

Apply these checks to both templates. Keep application rules, storage, queries,
translations, navigation and visual differences in the templates.

| Source under src/assets | Migration and acceptance check |
| --- | --- |
| team-picker.js | Keep one DualListbox. Use setSourceFilter for departments and setSourceItems only when candidates change. Use getSearch, setSearch, clearSearch and focusSearch. Preserve target members, pending checks and independent searches without synthetic events. |
| toolbar.js | Use formatValue for localized dates and accessible labels while keeping ISO values. Use beforeClose to focus invalid fields and keep the panel open. Check clearing and silent restoration with setValues or clear and { notify: false }. Keep view preferences separate. |
| app.js and src/shell.mjs | Use viewAllHref for the native notification link. Verify keyboard, context menu, middle click, Ctrl/Cmd click, link copying and callback counts. |
| editable-table.js | Use column maxLength of 80 and instance savedMessage. Check paste, invalid programmatic values, row changes and cancel. Preserve totals and validation. |
| tree-table.js | Use showFolderIcons, folderIcon(row, { expanded }) and toggleOnLabel. Remove duplicate click handlers. Verify one keyboard stop, expanded state and budget formatting. |
| data-table.js | Use onRowContextMenu(row, id, event) with retained Menu and trigger references. Verify right click, Shift+F10, Escape, focus return, sorting and paging. |
| announcement.js and request-form.js | Use validateFile for empty and duplicate names where applicable. Retain type, size and count policies. Test mixed selections, drops and removal with five valid files and independent errors. |

## Preserve sizing preferences

In src/layout.css use `@reference "isu-design-system/control-sizes.css";`.
Keep Tailwind v4 source scanning for complete class names. In preferences.js
preserve existing compact (XS tools, SM forms), standard (SM both) and roomy
(MD both) settings. Use MD for login, narrow screens and coarse primary pointers.
Apply desktop choices at lg with a fine primary pointer.

Apply one base class to the returned FilterToolbar, EditableTable, DualListbox
and DataTable roots. For compact tools use `isu-control-md lg:pointer-fine:isu-control-xs`.
Update existing roots when preferences change, including controls in open overlays.
Keep table density and panel dimensions independent. Verify both pagers and the
page-size select at 28, 36 and 44 px. For declarative FilterToolbar, DualListbox
and EditableTable, put the base size on the host and test repeated initialization. Retire broad descendant selectors
only after confirming coverage. Avoid observers, private DOM queries and CSS overrides.

## Verify and report

Use each project's existing Compose build and web service. Verify npm ci,
npm run build and the resolved package version in the build environment.
Regenerate tracked outputs via the existing workflow. Check the two local URLs
and compare both navigation layouts at 320, 375, 768, 1024 and 1440 px,
both themes and available locales. Measure rendered rectangles, fonts, padding,
icon alignment and overflow. Check mouse, touch, Tab, Shift+Tab, Escape, focus
restoration, dynamic init, repeated overlay use, cleanup and console messages.
Record actual device coverage. Update both READMEs and report results, remaining
workarounds and blockers per template. Do not commit, push, deploy or publish.
