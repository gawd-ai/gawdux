# gawdux

A shared Svelte 5 UI component library for building dense, operator-grade application shells. It provides the app sidebar and navigation chrome, list/table primitives (query bar, pagination, filter pills, master-detail shell), page scaffolds and command bars, form fields, and a design-token stylesheet — the reusable surface layer several apps build on, independent of any one product.

## Installation

```bash
npm install gawdux
```

Peer dependencies: `svelte@^5`, `@sveltejs/kit@^2`, `flowbite-svelte`, `flowbite-svelte-icons`.

## Public Imports

```svelte
<script lang="ts">
  import { AppSidebar, SidebarDropdownGroup } from 'gawdux/components';
  import { ListSurface, ListQueryBar, MasterDetailShell, PageCommandBar } from 'gawdux/primitives';
</script>
```

```typescript
import type { SidebarModule } from 'gawdux/types';
import { /* helpers */ } from 'gawdux/utils';
```

```css
@import 'gawdux/styles/tokens.css';
```

Supported package subpaths:

- `gawdux` (root) / `gawdux/components` / `gawdux/primitives`
- `gawdux/shell`
- `gawdux/admin`
- `gawdux/alert-ops`
- `gawdux/validation`
- `gawdux/pdf` (the PDF viewer; needs the optional peer `pdfjs-dist` 6.5 or later)
- `gawdux/test-support` (Node only: the geometry harness and the house rule runner)
- `gawdux/types`
- `gawdux/utils`
- `gawdux/styles/tokens.css`

## What's Inside

- **components**: `AppSidebar`, `SidebarDropdownGroup`, `SidebarFlyout`: the collapsible app navigation shell; `UserMenu`: the top bar's account menu.
- **shell** (`gawdux/shell`): the app shell kit, the phone shell with it: `AppShell` (the frame), `ShellHeader` (the header row), `ShellSidebar` and `ShellNavigationDrawer` (the side rail and its drawer), `ShellMainColumn`, `ShellRightColumn`, `ShellBarEnd` (the host's controls at the end of the bar along the bottom), `AccountCard` (the account card, a presentation of `UserMenu` a host opts into), `PlaceDoor`, the rail and trail resolver (`resolveRailPlace`, `createAppTrail`), the page heading (`createAppPageHeading`) and the compact switch (`createCompactViewport`, `createCompactFold`). See "The app shell".
- **primitives**: list and page building blocks: `Breadcrumbs` (the header's trail on one line, folding its middle into a menu), `ListSurface`, `ListQueryBar` (a register's search, quick filters and filter button on one line; `search={false}` for a register with no text search), `ListPaginationNav`, `FilterBar` (a list's toolbar; its `sort` is the house phone sort, which `ListSurface` and `ListPageScaffold` pass on)/`FilterPillRow` (its pressed pill kept in view while the row scrolls), `ListPhoneSort` (the same sort for a register in a card, drawn above its table; `DataTable`'s `sort` draws it), `SavedViewsRail` (drawn only with a saved view to choose or a query to save), `MasterDetailShell` (its rail rows `RailRowButton`: the icon on the title line, the meta line under it at the row's edge), `ListPageScaffold`/`EditablePageScaffold`, `PageCommandBar`, `PageCommandBarZones` (the bar's three zones as state an app shell holds, for `PageFrame`), `PageTabs` (its status after its strip, never over a tab, in a space of its own while the strip scrolls; its open tab kept in view; each tab an icon and its label from `TabTitle`, the icons alone while the labels do not fit the strip's box), `fitLabels` (a row of labelled controls, a tab strip or a strip with its tools, shows its labels while they fit its own box and its icons alone when they do not, a tool then the house icon button and a choice its short value), `scrollEdges` (anything that scrolls sideways fades at the edge where more of it lies, one way: a tab strip, a row of filter pills, a drawing in its box), `FormField`, `ReadonlyField`, `TimeField` (a time of day on the 24-hour clock), `DateField` (a date a person types, "YYYY-MM-DD", the browser's picker behind its calendar button), `EmptyValue` (the house's one empty value), `ClockScope`, `Instant` and `ClockNote` (a surface names its clock once, and its times read bare), `CardContainer`, and more.
- **detail and table primitives**: `StatTile`/`StatTileStrip` (a detail overview's KPI tiles: label, value, meta, icon, a state tone, a go-to icon drill-down; the strip wraps and never clips), `SectionLink` (the go-to-section arrow, no words, at the top right of a card header or tile; `CardContainer` takes it as `link`), `IconButton` (the house's icon action, flat in light and dark, named by its tooltip; `danger` turns red only on hover; `size="md"` in a header, a 44px target on a phone; a glyph as its children), `DataTable` (a `TableContainer` with column definitions, `SortableHeadCell` headers, cells from a snippet, each labelled with its column, and the house empty row; every register's table reads as labelled cards on a phone, tokens.css "A register on a phone"), `IconLabel` (an icon and a word, the shape of a cue), `StatusBadge` (a coloured word, optionally with an icon), `HeaderStatus` (a pane header's state: the status chip, always, and a lock beside it while the viewer cannot edit, the reason in its tooltip), `TableContainer`, `SortableHeadCell`, `HeadCell` (the labelled, non-sortable header of a hand-built table, with an optional column icon), `EmptyStateRow`, `CollectionEmptyState`.
- **alert-ops**: `AlertOpsConsole`, the Alert Operations surface (alert groups, detail, silences), transport-agnostic. Its tabs carry icons; its denied and unavailable states are the house `CollectionEmptyState` on the page surface, and with `healthBar={false}` the host's bar carries status and Refresh, so the unavailable state offers no Retry of its own.
- **admin** (`gawdux/admin`): tenant-administration blocks, presentation only (the host loads, authorizes and performs every change): `MemberAccessCard`, `SecurityActivityList`, `AuditHistoryTable`, `RoleMembersCard` (who holds a Role: a quiet trash icon raises the removal for the host to confirm, a picker adds), and the AI + Bots blocks: `AiUsageReport` (totals as tiles, `AiUsageBars` per day, one share-bar card per breakdown; turns and tokens, never money), `BotRail` (bots with avatar, role and one state, for every tab that picks a bot first), `BotIdentityHeader`, `BotConfigView` (a config read, the other half of `BotConfigFields`' edit), `BotContextCard` (the composed block a bot reads, by parts), `BotToolAccess`.
- **the house rules**: the rulebook ([docs/UI_UX_PRINCIPLES.md](docs/UI_UX_PRINCIPLES.md): each rule in plain words, and how it is held: a guard, an owner, or review), the readers that hold it (`gawdux/utils`), the runner that applies them to a tree (`createHouseRules`, `gawdux/test-support`) and the tab icon table (`TAB_ICONS`, `extendTabIcons`, `gawdux/primitives`). See "The house rules".
- **styles/tokens.css**: the shared design tokens (color, spacing, density) that give host applications a common visual language.

## Row navigation

Keep a real anchor in a row for keyboard navigation and native link controls.
Use `activateRowLink` from `gawdux/utils` on both `click` and `auxclick` to make
the rest of the row follow that destination:

```svelte
<tr
  onclick={(event) => activateRowLink(event, href, { navigate })}
  onauxclick={(event) => activateRowLink(event, href, { navigate })}
>
  <td><a {href}>Item</a></td>
  <td>Other row content</td>
</tr>
```

`navigate` is the host router. Modified and middle clicks open a separate browsing
context with `noopener`, or use the host's optional `open` adapter. Nested links,
controls and editable content are untouched; selected text, cancelled events,
Alt-click and secondary clicks do not navigate. Mark custom interactive regions
with `data-row-interactive`. `rowLinkIntent` exposes the decision without effects.

A row that answers a click of its own (a disclosure row that opens its detail
beneath it) asks `isRowClickTarget` from `gawdux/primitives`, the guard
`rowLinkIntent` and `DataTable` ask: a click on a control, or inside one, is
the control's, and so is a click whose target the control removed on the way
(a chevron that swaps its icon on open), so the row never undoes what the
control did.

## Density

Table cells, cards and stat tiles take their padding from `--gawdux-*` knobs
in `styles/tokens.css`. The defaults are the geometry these surfaces always
had; a product changes density by redeclaring knobs after the import, never
by overriding component classes:

```css
@import 'gawdux/styles/tokens.css';
:root {
	--gawdux-table-cell-py: 0.3125rem; /* default py-4 */
	--gawdux-table-row-height: 2.5rem; /* default auto; a minimum */
	--gawdux-card-padding: 0.75rem; /* default p-4 */
}
```

| Knob | Default | Drives |
| --- | --- | --- |
| `--gawdux-table-cell-px` | `px-6` | body and head cells, inline |
| `--gawdux-table-cell-py` | `py-4` | body cells, block |
| `--gawdux-table-head-py` | `py-3` | head cells, block |
| `--gawdux-table-row-height` | `auto` | minimum body row height; a table's only, never a card cell's where a register reads as cards |
| `--gawdux-card-padding` | `p-4` (1rem) | one padding inside a card at every width: `CardContainer`'s header sides and body, `.card-header`'s sides, `.card-content` |
| `--gawdux-card-header-py` | `py-3` | the card header's band, above and below its title |
| `--gawdux-icon-size` | `1.25rem` (`.gawdux-icon`) | the house icon: a header's icon button, glyph and lock, a pane's item icon, a tab's icon, a rail row's icon |
| `--gawdux-tile-padding` / `-nested` | `p-3` / `p-2.5` | `StatTile` |
| `--gawdux-tile-gap` / `--gawdux-tile-min-width` | `gap-3` / `9rem` | `StatTileStrip` |
| `--gawdux-page-inset` | `p-4` (1rem) | the content inset of every host, one value on all four sides |
| `--gawdux-panel-wide-max-width` | `max-w-6xl` (72rem) | `.panel-col-wide`, `MasterDetailShell`'s card |
| `--gawdux-table-head-icon-size` | `1rem` (`h-4 w-4`) | a column header's icon, square |
| `--gawdux-table-head-icon-gap` | `0.5rem` (`gap-2`) | between a header's icon and its label |
| `--gawdux-table-head-icon-color` | `currentColor` | the icon's colour: the header's own ink |
| `--gawdux-table-head-icon-display` | `block` | `none` drops the icons (under a media query, say) |

The table knobs apply to flowbite cells inside a `TableContainer`,
`ListSurface` or `DataTable` that still carry flowbite's default padding; a
cell that sets its own padding keeps it.

### Column header icons

A column header may carry an icon before its label, and every header path
draws it in one shape: `span.table-head-label > svg.table-head-icon + span`.
A `DataTable` column takes `icon`, a `SortableHeadCell` takes `icon` (and
`wrap`), and a hand-built table's labelled, non-sortable header is a
`HeadCell` (`label`, `icon`, `align`, `className`, and `wrap` for a long label
in a wide table, which is one line otherwise); an empty or screen-reader-only
header stays a plain `TableHeadCell`. The blocks that write their own
headers (`AuditHistoryTable`, `SecurityActivityList`, `AlertOpsConsole` with
`AlertGroupTable` and `SilenceTable`) take an optional `headIcons` map keyed
by their columns, empty by default.

The icon is always `aria-hidden` (the label carries the meaning) and never
shows the sort: on a sortable header the order is icon, label, arrow, and the
active column is told by the arrow and `aria-sort`. The four head-icon knobs
size, space, colour and show it. Its rule in `tokens.css` is unlayered, so it
outranks the icon's own size utility (`w-5 h-5`) and holds when a
consumer's Tailwind does not scan gawdux; importing `tokens.css` into a
cascade layer gives the utility the win back.

The library ships the mechanism, never the meanings: which column carries
which icon is the product's vocabulary. A product that passes no icon
renders the headers it rendered before. For a smaller icon that disappears
on phones:

```css
:root {
	--gawdux-table-head-icon-size: 0.875rem; /* default 1rem */
	--gawdux-table-head-icon-gap: 0.375rem; /* default 0.5rem */
}
@media (width < 48rem) {
	:root {
		--gawdux-table-head-icon-display: none; /* default block */
	}
}
```

### Content inset

A tab's content sits one inset from its panel's edges, and only the box that
hosts the content sets it. The hosts are `.scroll-surface` (PageTabs' panel),
`EditablePageScaffold`'s body, and any surface of a product's own that carries
the `page-inset` class. Nothing inside a host pads itself toward the host's
edges: a tab body opens on a plain `space-y-3` div, `MasterDetailShell` adds
no inset inside a host (its own inset is the fallback for a shell in a bare,
unpadded panel), and `TabFillPanel` adds none. The inset is one value on all
four sides, so a card in a panel stands as far above the command bar (or an
open drawer's seam) as below the tab strip and in from the sides. The shell's
card is `.master-detail-card`, capped by `--gawdux-panel-wide-max-width` like
`.panel-col-wide`. A fill tab whose content
scrolls is `<TabFillPanel scroll>`: the panel becomes the one scroller, spans
its host's padding box and pads itself with the same knob, so the scrollbar
sits at the panel's edge. `EditablePageScaffold`'s body is also the page's
scroller: a page that stacks its own cards on the scaffold's `surface` scrolls
there when they are taller than the frame, and content that fills the height
scrolls itself, so the body draws no second bar. A list's toolbar (`FilterBar`, which `ListSurface`
draws at the top of every list's surface: the saved views rail and the filter
row) takes the knob at its top and its sides, so its first control stands as
far below the surface's top as in from its side.

For two-pane cards that fill the panel:

```css
:root {
	--gawdux-panel-wide-max-width: none; /* default 72rem */
}
```

### No shadow inside the page

The page has one elevation, `--gawdux-surface-elevation`: the outermost
content surface (the page's panel on the shell's background) and the command
bar fused with it draw it, and tokens.css draws it for them. A surface that
sits in the page draws no shadow, in light or dark: a card (`CardContainer`,
on its own house surface, `.card-container`), a panel, a pane, a table's box
(`TableContainer`), a tile (`StatTile`), the two-pane card
(`MasterDetailShell`), a drawer, a notice (`PageFeedback`), a selected rail
row or pill. A shadow belongs only to what floats above the page and closes
(a menu, a popover, a picker's list, a toast, the command palette) and to a
focus ring.

`gawdux/utils` carries the rules' reader for a static guard:
`surfaceShadows(source)` lists every shadow a source writes (a Tailwind
shadow utility with any variant, a `box-shadow` that draws one, a
`drop-shadow` filter), comments excluded; `shadowedFlowbiteImports(source)`
lists an in-page Flowbite component that hard-codes a shadow (Card); and
`insetOverrides(source)` lists every read of the inset knob and every
fill-height calc. A host's suite holds its files to an allow-list of the
floating ones; this library's own does (`tests/house-surface-rules.test.ts`).

### Light and dark draw the same lines

A theme changes an edge's colour, never whether it is drawn. An edge a class
list draws in light in a colour of its own (a border, a ring, the line
between a list's rows) is drawn in dark too: never transparent, of no width
or style, or the colour of the dark surface it sits on, the house's dark edge
being gray-700 (`--gawdux-border`). In dark a card and the page's content
surface (`.page-tabs-shell`, `.table-container`, a list's surface) both draw
`--gawdux-surface-card`, gray-800; `--gawdux-surface`, gray-900, is the
shell's background around them. `vanishingDarkEdges(source, file)` lists
every edge a component's markup draws in light and not in dark, reading each
element's dark surface where the markup names it (an element's own
`dark:bg-*` or its nearest enclosing one's), else the card surface, and in a
module's class strings the edges a theme removes; a guard holds its files to
none.

## Account menu

`UserMenu` (`gawdux/components`) is the account menu of an app shell's top bar:
a card showing the avatar, the name and the email on two lines, which expands
in place over the page into the tenant and the access chips, the account's
rows, sign-out and the product's version.

```svelte
<script lang="ts">
  import { enhance } from '$app/forms';
  import { afterNavigate } from '$app/navigation';
  import { UsersOutline } from 'flowbite-svelte-icons';
  import { UserMenu, type UserMenuItem } from 'gawdux/components';

  let { user, tenant, grade } = $props();
  const items: UserMenuItem[] = [{ label: 'Members', href: '/app/members', icon: UsersOutline }];
  let open = $state(false);
  afterNavigate(() => (open = false));
</script>

<UserMenu
  bind:open
  name={user.name}
  email={user.email}
  tenant={tenant.name}
  access={[grade]}
  {items}
  signOutAction="/signout"
  signOutEnhance={enhance}
  product="Product"
  version="v1.4 · 212"
  versionTitle="Built from abc1234"
>
  {#snippet mark()}<img src="/mark.svg" alt="" width="16" height="16" />{/snippet}
</UserMenu>
```

- **Trigger**: always the avatar (initials derived from the first and last word
  of `name`, or `initials`, or `avatarSrc`), the name and the email (left out
  when it repeats the name). Nothing in it depends on the open state, colours
  included, so opening never moves or recolours it; only the chevron turns. The
  card lifts on hover and while open.
- **Context**: the tenant is the open menu's first line, on the text column,
  with the `access` chips right after it and `accessLabel` as an optional
  caption before them ("Roles"). It is not a row (no icon, no hover), and it
  describes the menu for a screen reader. It is never a trigger line.
- **Rows**: `items` are links (`href`) or buttons (`onclick`) with an optional
  16px `icon`. `extraItems` renders custom rows after them; each must carry
  `role="menuitem"`, `tabindex="-1"` and the class `gawdux-user-menu-item`.
  Sign-out is the last row: a POST form to `signOutAction` (with
  `signOutEnhance` applied, e.g. a SvelteKit `enhance`), or `onsignout`, or
  absent when neither is given. It is red on its icon and its word only. The
  row under the pointer takes the focus, so one row is highlighted at a time;
  the focus ring shows for the keyboard only.
- **Footer**: `{product} {version}` in one text run, `versionTitle` as the
  tooltip, `mark` in a 16px box in the leading column; `footer` replaces the
  content inside the same 32px row. No footer when none of these is given.
- **Keyboard**: the WAI-ARIA menu button pattern. Enter, Space or ArrowDown
  opens on the first row, ArrowUp on the last; the arrows wrap, Home and End
  jump, Escape closes and returns the focus to the trigger (never from a
  control the person moved to), Tab closes and moves on. The closed body is
  `inert`.
- **Closing**: click toggles; an outside press, the focus leaving the menu and
  a history navigation (popstate) close it; leaving a menu the pointer opened
  closes it after 150ms unless the pointer comes back. Bind `open` and set it
  false on the host's own navigations (`afterNavigate`), as above.
- **Geometry**: the root reserves the 44px height, so the toolbar never
  reflows, and is as wide as the trigger's content between
  `--gawdux-user-menu-min-width` (208px) and `--gawdux-user-menu-width`
  (272px); the open body never widens it. The panel grows to its natural
  height above the page (z-index 60). Below `compactBelow` (768 by default:
  below 768px; 1024: at or below 1024px, the compact width of
  `SHELL_BAR_QUERY`, 1024 itself included; or 0 for never) the closed menu
  is the avatar alone; open, the avatar
  stays put, the panel grows to its left and stops at the 16px gutter.
  `compact` gives the same avatar at every width, for a header whose trail
  needs the room (see [Giving the trail room](#giving-the-trail-room)); the
  menu carries the full-size probe (`data-room-full`) that header reads. The
  name stays the trigger's accessible name, and the closed card names the
  person in its tooltip at every size, the avatar alone whatever made it the
  avatar and a name the full card cuts; the tooltip is the card's, not the
  trigger's, so it adds no description, and it goes while the panel is open.
  A `presentation` receives `compact` too.
- **Styling** is scoped CSS over the tokens (`--gawdux-surface`,
  `--gawdux-menu-surface`, `--gawdux-border`, `--gawdux-menu-divider`,
  `--gawdux-menu-item-hover`, `--gawdux-chip-surface`, `--gawdux-avatar-surface`,
  `--gawdux-avatar-text`, `--gawdux-text-danger`, ...), never Tailwind
  utilities, so it renders styled even where the host's Tailwind does not scan
  this package.

## Breadcrumbs

`Breadcrumbs` (`gawdux/primitives`) is an app header's trail: one line that
never wraps and never clips a crumb.

```svelte
<script lang="ts">
  import { Breadcrumbs, StatusBadge } from 'gawdux/primitives';
  import type { BreadcrumbCrumb } from 'gawdux/utils';

  let { crumbs, status }: { crumbs: BreadcrumbCrumb[]; status: string | null } = $props();
</script>

<Breadcrumbs items={crumbs} className="h-14" trailing={status ? chip : undefined} />

{#snippet chip()}<StatusBadge color="green" label={status ?? ''} />{/snippet}
```

- **Items**: `{ label, href?, icon? }`, first crumb first; the last is the
  current page (`aria-current="page"`). The first crumb's `icon` stands in
  front of its words; on every later crumb `icon` is the separator before it,
  a chevron when it has none.
- **A level the page's header names**: a last level marked `namedByHeader`
  is the item a page's own header names beside its status. Above the compact
  width the line leaves it out and ends at the item's place, every level a
  link and none marked as the current page; at the compact width the page's
  row names it and opens the whole path.
- **Giving way**: every crumb shows in full while the trail fits. When it does
  not, each step comes only when the one before is not enough:
  1. the crumbs between the first and the current page fold into one `…`
     button, from the inside out (the crumb nearest the middle first, the
     root side first on a tie), so the current page's parent folds last;
  2. the first crumb shows as its icon alone, still a link, its name in a
     tooltip;
  3. the current page ellipsizes, its full name in a tooltip, down to its
     readable minimum: its own width, separator included, up to 64px
     (`BREADCRUMB_LEAF_MIN_PX`, four or five characters), never below it;
  4. the first crumb folds into the `…` button too, which then stands first
     with no separator before it: the trail reads "… › Pack…".

  `trailing` (a status chip) rides beside the current page and never gives
  way. Past the narrowest the trail can go, the page holds its minimum and
  the trail's box clips the end.
- **Menu**: the `…` button opens a small menu under it, not a dialog, listing
  in order every level the trail does not name: the first crumb when it shows
  as its icon or is folded, the folded crumbs, the current page when it is
  cut. A level with an `href` is a link; one without is words the arrows pass
  over. It is `position: fixed`, so a clipping box around the trail never
  cuts it.
- **Keyboard**: the WAI-ARIA menu button pattern. Enter, Space or ArrowDown
  opens on the first link, ArrowUp on the last; the arrows wrap, Home and End
  jump, Escape closes and returns the focus to the button, Tab closes and
  moves on. A press outside, the focus leaving and a new trail close it. An
  Escape from anywhere closes a menu the pointer opened and is taken
  (`preventDefault`), so a page handler that reads `defaultPrevented` (a
  dock closing on Escape) leaves it alone.
- **Focus on a re-plan**: the focus follows its level. A focused menu row
  whose level comes back to the trail (the trail unfolding closes the menu)
  hands the focus to that level's crumb, its link or, without one, the
  current page; a focused crumb that folds hands it to the `…` button. The
  button keeps the focus wherever it moves, the trail narrowing or widening,
  its menu open or closed as it was; only the trail unfolding whole hands it
  on, to the crumb of the first level the button stood for.
- **Measuring**: a hidden copy of the trail is measured once per trail and
  again when its size changes (a web font arriving); a `ResizeObserver` on the
  trail's box re-plans on every resize (a sidebar or a dock opening) from those
  widths, without reading the layout. Unmeasured (server render, no
  `ResizeObserver`) the trail shows whole. The root grows into its row
  (`flex: 1 1 0%; min-width: 0`): give it the room, not a width of its own,
  and add no rules of your own to its crumbs.
- **The room it needs**: `room` (bindable) reports, once the trail is
  measured, `available`, the width its box has, and two widths it needs:
  `whole`, every crumb in full with the chip, and `page`, the current page
  whole with the chip, the crumbs on the way folded and the first as its icon
  (from that width up the page is never cut). The needs come from the
  measures alone, never from the room, so a host that gives the trail room
  decides again without undoing itself. `breadcrumbNeed` is the same
  arithmetic, pure. A new trail keeps the last report until it is measured.
- **Words**: `label` names the landmark ("Breadcrumb"), `moreLabel` the `…`
  button ("Show the hidden levels").
- **Styling**: the crumbs keep the token classes `.breadcrumb-title`,
  `.breadcrumb-section-icon` and `.breadcrumb-chevron`; the layout and the
  menu (UserMenu's surface and rows) are scoped CSS over the `--gawdux-*`
  tokens.

## Giving the trail room

`createRoomYield` (`gawdux/utils`) lets header controls give their room to a
sibling that needs it: the account menu shows its avatar alone so the trail
beside it reads whole.

```svelte
<script lang="ts">
  import { UserMenu } from 'gawdux/components';
  import { Breadcrumbs, type BreadcrumbRoom } from 'gawdux/primitives';
  import { createRoomYield } from 'gawdux/utils';

  let { crumbs, user } = $props();
  let trail = $state<BreadcrumbRoom | null>(null);
  let account = $state<HTMLElement>();
  const room = createRoomYield({
    sibling: () => (trail ? { available: trail.available, need: trail.whole } : null),
    controls: () => [account]
  });
</script>

<header class="flex items-center gap-2">
  <Breadcrumbs items={crumbs} bind:room={trail} />
  <div bind:this={account}>
    <UserMenu name={user.name} compact={room.yields(0)} />
  </div>
</header>
```

- **The rule**: a control yields when the sibling needs more than the room it
  would have with every control at full size; the controls yield in the order
  given (`controls`), each only when the ones before it are not enough, and
  each comes back as soon as the sibling fits without it. A control already
  as narrow as it yields (an avatar by a narrow viewport's own rule) gives
  nothing and never yields; the next one yields in its place. `planRoomYield`
  is the rule, pure: the need rounds up and the room down, as the trail plans
  its own fit, and a sibling that needs nothing takes no room.
- **Stable**: the room at full size is the sibling's box now plus what each
  yielding control gave it, from each control's full width at the viewport
  the row has now. It is the same whether a control yields or not, so a yield
  never undoes itself and the row never oscillates, a breakpoint crossed
  included. The decision never reads how the trail fits after a control
  yielded.
- **Full width**: a control's full width is read from the element marked
  `data-room-full` inside its box, in every state: an invisible probe laid out
  at the control's full size whatever it shows (`position: absolute`,
  `visibility: hidden`, the control's full-size width rules). A control whose
  full width changes with the viewport needs one, or a yield taken below its
  breakpoint would read its avatar as its full size above it. `UserMenu`
  carries its own; a `presentation`, or a control of the host's, renders one
  beside its spacer. Without a probe the full width is the last one the box
  had while the control did not yield, right for a control with no breakpoint
  of its own.
- **When it decides**: whenever the sibling reports, so on every resize of
  the row (a sidebar collapsing, a dock opening) and on a new trail. Every
  change in the row reaches the trail's box, which takes the room the
  controls leave. Until the trail is measured the controls stay at full size,
  so a server render and its hydration agree.
- **Ports**: `sibling` gives the room and the need (the host picks `whole` or
  `page`); `controls` gives the boxes that hold the controls, a missing one
  taking no part; `compactWidth` (44 by default) is a control's width while it
  yields, until it has yielded once and been measured. Read `yields(index)` in
  the markup that renders the controls.

## The app shell

`gawdux/shell` is the app shell as parts a host composes: the frame, the
header row, the side rail and its drawer, the right column, the controls at
the end of the phone shell's bar and the account card. At or below the
compact width (`SHELL_BAR_QUERY`, 1024px) it is the phone shell: the side
rail is a drawer the header's menu button opens, the header is one row, and
one bar runs along the bottom with the account at its right end. The kit
names no product: the brand, the account, a switcher and the notices are
the host's, and a slot left empty draws nothing. The toast is not part of
it: `MessageHost` (`gawdux/primitives`) over `createMessageCenter` is the
toast, placed clear of the bar.

```svelte
<script lang="ts">
  import { UserMenu } from 'gawdux/components';
  import { PageFrame } from 'gawdux/primitives';
  import {
    AppShell, ShellHeader, ShellSidebar, ShellNavigationDrawer,
    ShellMainColumn, ShellRightColumn, ShellBarEnd,
    resolveRailPlace, sidebarActiveUrl, createAppTrail, rightColumnHolds
  } from 'gawdux/shell';

  let { data, children } = $props();
  let navigationOpen = $state(false);
  let compact = $state(false);

  const trails = createAppTrail({ icons, root: '/app', home: { label: 'Dashboard' } });
  const place = $derived(resolveRailPlace(page.url.pathname, sidebar, { home: homeHref }));
  const active = $derived(sidebarActiveUrl(page.url.pathname, place?.item.href ?? null));
  const trail = $derived(
    trails.buildAppTrail({ pathname: page.url.pathname, pageData: page.data, place })
  );
  const right = $derived(rightColumnHolds({ chat: data.chatAvailable }));
</script>

{#snippet brand({ collapsed })}<img src="/mark.png" alt="" /><span class:collapsed>Example</span>{/snippet}
{#snippet account({ compact })}<UserMenu name={user.name} {compact} compactBelow={1024} ... />{/snippet}
{#snippet barAccount()}<UserMenu name={user.name} theme={{ cookieName: 'example.theme' }} ... />{/snippet}
<!-- Neither menu is given an id: the bar's takes its own. A host that names one names both, differently. -->
{#snippet barEnd()}<ShellBarEnd account={barAccount} />{/snippet}

{#snippet sidebar()}
  <ShellSidebar config={sidebar} activeUrl={active} initialOpen={data.sidebarOpen} {homeHref} {brand} />
{/snippet}
{#snippet drawer({ close })}
  <ShellNavigationDrawer config={sidebar} activeUrl={active} {homeHref} {brand} onclose={close} />
{/snippet}
{#snippet header()}
  <ShellHeader
    {trail}
    onOpenNavigation={() => (navigationOpen = true)}
    {account}
    {...right ? {} : { themeCookieName: 'example.theme' }}
  />
{/snippet}
{#snippet rightColumn()}
  <ShellRightColumn panelOpen={chat.open} panelWidth={chat.width} themeCookieName="example.theme">
    <!-- A chat panel beside its rail; the rail is a ShellBar and takes `barEnd` as its end. -->
  </ShellRightColumn>
{/snippet}

<AppShell bind:navigationOpen bind:compact {sidebar} {drawer} {barEnd} {...right ? { rightColumn } : {}}>
  <ShellMainColumn {header} covered={compact && chat.open}>
    <PageFrame bar={commandBar}>{@render children()}</PageFrame>
  </ShellMainColumn>
</AppShell>
```

- **`AppShell`**: the frame. The side rail, the main column and the right
  column side by side, as tall as the screen, never scrolling as a whole. At
  the compact width the rail is not drawn, the shell leaves the bar's room
  (`--gawdux-shell-bar-space`) under the page and the safe-area insets at its
  sides, and the bar is the right column's rail when the column holds
  something (`rightColumn`), the shell's own bar otherwise (`barEnd`), so
  the account is at the bar's right end with chat on or off. `navigationOpen`
  (bindable) draws `drawer`; a drawer left open closes when the screen grows
  past the compact width, and the drawer is never drawn above it, whoever
  set `navigationOpen` there. `compact` (bindable) is the shell's one reading
  of the compact width in script. Above the compact width the rail ends
  level with the page's panel (`PageFrame`'s), the frame's gutter off the
  screen's bottom. A printout is the page: the rail, the shell's own bar
  with its room and an open drawer are left out.
- **`ShellHeader`**: the menu button (a 44px target tight to the screen's
  edge, at the compact width alone), the trail (`Breadcrumbs`), then above
  the compact width the host's `switcher`, `account` and `notices`, and the
  theme toggle when `themeCookieName` is given (a shell with no right column
  to hold it). At the compact width it is one row 48px tall and none of the
  controls at its end is drawn. `account` and `switcher` are told `compact`
  while the trail needs their room (`createRoomYield`).
- **`ShellSidebar`**: `AppSidebar` with the home link and the host's `brand`
  at its head and the collapse button at its foot. `initialOpen` is
  `AppSidebar`'s own: pass the rail's state when the server knows it (a
  cookie), or leave it out and the rail restores it from the config's
  `storageKey` when it mounts. **`ShellNavigationDrawer`**:
  the same rail as a modal drawer from the left edge. The focus stays inside
  it, Escape, a press on the backdrop and a press on a link close it,
  everything beside it is inert and the page does not scroll: all of it is
  `activateFocusScope` (`gawdux/utils`), and the drawer adds none of its own.
  Its layer covers the screen at every width: a host that composes it
  without `AppShell` draws it at or below the compact width only, and closes
  it when the screen grows.
- **`ShellMainColumn`**: the header, then the page. `covered` makes it inert
  and hidden from assistive technology while a panel is the view.
- **`ShellRightColumn`**: a cap level with the header (a spacer the open
  panel's width with the host's `capStart`, then the theme toggle over the
  48px rail), then what the column holds. At the compact width it takes no
  width and its cap is not drawn; `viewLabel` names the open panel as a
  dialog while it is the view.
- **`ShellBarEnd`**: the `notices`, then the `account`, last in the bar
  (`ShellBar`'s `end`). The header's account and the bar's are both in the
  page at every width, one of them not drawn. A `UserMenu` with no `id` takes
  `gawdux-user-menu` in the header and `gawdux-user-menu-bar` in the bar, so
  no id is in the page twice; a host that gives the two menus an `id` gives
  them two.
- **`AccountCard`**: the account card, for a host that opts into it by
  drawing it in place of `UserMenu`. It is `UserMenu` with its own
  `presentation`, so the keyboard, pointer and focus behaviour are the
  menu's. In a header: a card that names the person and grows downward when
  opened, Profile and Sign out side by side, the role chips under the access
  label and a line with the product's `mark` and version. In the bar: the
  avatar alone, its sheet above the bar holding the theme as a row
  (`themeCookieName`), the host's `extras` (more rows) and `meter` (a
  reading). `UserMenu`'s own sheet (the tenant first with the access after
  it, the rows left-aligned with sign-out last, the mark and the version on
  one line) stays the default for every host that does not opt in.
- **`PlaceDoor`**: a command that opens the item in another place of the
  app. Its caption is the place alone beside the place's icon; its accessible
  name is "Open in {place}".

### The rail and the trail name one place

`resolveRailPlace(activeUrl, sidebarConfig, { scopes, home })` answers the
place a page lies in as the side rail names it: the item the address falls
under and the group holding it. An item holds its own address and every
address below it, the longest on a slash boundary winning, plus the
addresses its `scopes` name. The `home` holds its own address alone, since
every page lies under it: a host whose rail has a home names it, or a page no
item holds would be marked as the home. Hand the sidebar the item itself
(`sidebarActiveUrl`), so the rail's mark and the host's are one answer.

`createAppTrail(options)` builds the header's trail from the same place.
`buildAppTrail({ pathname, pageData, place })` gives a page that states its
trail (`pageData.appBreadcrumb`) that trail; a page that states a trail of no
levels (an address no item holds) the rail's place and nothing below it, so
a hidden item reads exactly as an unknown one; any other page the rail's
place and the address's levels below it. A page an item holds by a scope
lies outside the item's own address: its trail is the rail's place, then the
address's own levels, each a link to its own address. The first crumb alone carries the
section's icon (`icons`, by a page's `iconKey`, a rail group's or item's id,
or an address's first segment); every later crumb the separator. `appPath`
and `href` take a host's prefix off an address and put it back, `root` is
the app's own root, `unlinked` names first segments with no page of their
own, and `filed` files an address under another parent than its path says.

`createAppPageHeading()` holds a page's heading after an in-place change: a
page reads its controller from `APP_PAGE_HEADING_CONTEXT` and sets its name
and status for its own address; the shell renames the trail's leaf
(`heading.trail(pathname, items)`) and hands the status to the page's own
header (`heading.status(pathname, stated)`, through `PAGE_STATUS_CONTEXT`).

`createCompactFold({ isOpen, setOpen })` folds a side panel when the screen
turns compact and opens it again when it grows back; call `sync(compact)`
from an effect. A panel a person opens or closes by hand while compact is
left as they set it.

## HeaderStatus

`HeaderStatus` (`gawdux/primitives`) is a pane header's state: the status chip,
always shown, and a small lock beside it while the viewer cannot edit.

```svelte
<HeaderStatus color="yellow" label="In approval" lockReason={canEdit ? null : reason} />
```

- **Chip**: a `StatusBadge` in the header's density (`px-1.5 py-0
  text-[10px]`); `color` and `label` are the host's vocabulary, the same words
  and colours its lists use. `className` merges further chip classes.
- **Lock**: drawn only while `lockReason` holds words. It carries none of its
  own: the reason is its tooltip and its accessible name (`role="img"`), and
  it is the header's quiet secondary grey, so the chip's colour stays the one
  signal.

## The PDF viewer

`PdfViewer` (`gawdux/pdf`) shows a PDF in the page. The host serves the
document and pdf.js's worker; the viewer fetches the whole file in one request
(a host that produces each copy on request, such as a stamped copy, never
receives range requests; `rangeRequests` turns them on), draws pages as they
come near the view, releases those far from it, and fits the viewer's width up
to `maxPageWidth` (960px). Zoom goes in steps from half to three times that
width inside the viewer's own scroller; on a phone the controls are 44px
targets. The viewer offers no download, print or text selection: what a reader
may take away is the host's decision, offered outside it. A file that cannot
be opened shows the host's `failure` snippet and calls `onerror`.

```svelte
<script lang="ts">
  import { PdfViewer } from 'gawdux/pdf';
  import workerSrc from 'pdfjs-dist/legacy/build/pdf.worker.mjs?url';
</script>

<div style="height: 70vh">
  <PdfViewer src="/documents/42/file" label="Supply agreement, version 3" {workerSrc}>
    {#snippet failure()}<a href="/documents/42/file?download=1">Download the document</a>{/snippet}
  </PdfViewer>
</div>
```

The viewer fills its parent's height, so the host gives the parent one. pdf.js
is imported in the browser only (its legacy build, for older mobile browsers).
Documents that need pdf.js's character maps, standard font data, wasm decoders
or colour profiles get them through `resources`, from URLs the host serves.

## Host Contract

gawdux is presentation and interaction only. The host application owns routing, data, and business logic, and passes model objects (nav modules, list rows, page state) into these components. Where a component's behavior is owned by the host — sidebar label animation, list selection, command-bar actions — the source comments say so generically; gawdux is not tied to any particular product.

### Confirmation presentation

`ConfirmationCommandSurface` has one presentation, the house drawer at the
command bar (`CommandBarConfirmationPresentation`, `PageCommandBarConfirm`):

```svelte
<script lang="ts">
  import { ConfirmationCommandSurface } from 'gawdux/primitives';
  let { request, busy, error, confirm, cancel } = $props();
</script>

<ConfirmationCommandSurface {request} {busy} {error} onconfirm={confirm} oncancel={cancel} />
```

The question stays at the content edge in the house `.page-command-drawer`
while Cancel/Confirm take the bar's center registration. Existing page actions
return when the request closes. Without a bar context the buttons render
beside the question. The surface blocks busy interaction, prevents duplicate
dispatch, allows retry after a settled attempt and restores the request's
invoking control or fallback. Request ids define distinct decisions and
remount the presentation; hosts must give a new decision a new id.
`DiscardNavigationCommandSurface` is the same drawer, worded for unsaved
changes ("Keep editing", the destination's confirm), and `CommandDrawer` is
the house drawer for a decision that takes words or fields. None has chrome
of its own or a shadow. What a drawer holds starts at its start edge (a
field's label, the field, a line under it); only the decision's own words
are centred: `.page-command-drawer-title`, `-message`, `-code` and `-error`.
A form body needs no `text-left` of its own. Every decision pair
(`PageCommandBarPair`, and so edit mode, a confirmation and the discard
guard) draws Cancel with the house's cancel icon and the act with its own:
the check unless the host gives one (`actIcon`; `confirmIcon` on
`PageCommandBarConfirm` and on a confirmation request, the trash for a
delete). The surface supplies guarded callbacks; the host still
owns the action, authorization and outcome. `ConfirmationCommandRequest`,
`createPageCommandBarRegistry` and `PageCommandBarZones` are shared exports,
not host-local copies.

### The command bar's zones

An app shell holds the bar's three zones as one `PageCommandBarZones`, made
once in its persistent layout: it publishes the instance's `context` as
`PAGE_COMMAND_BAR_CONTEXT`, where pages register what they put in the bar,
and hands the instance to `PageFrame`, which renders each zone. Read the
zones in runes mode: a legacy-mode template does not track state on a class
instance.

```svelte
<script lang="ts">
  import { setContext } from 'svelte';
  import { PAGE_COMMAND_BAR_CONTEXT, PageCommandBarZones, PageFrame } from 'gawdux/primitives';
  let { children } = $props();
  const bar = new PageCommandBarZones();
  setContext(PAGE_COMMAND_BAR_CONTEXT, bar.context);
</script>

<PageFrame {bar}>{@render children()}</PageFrame>
```

Each act a zone holds itself (a button or a link) is the bar's 36px height
with a mouse and a 44px target on a touch pointer at or below 1024px
(tokens.css); the pagination's chevrons are the pill's.

A count in the bar is `PageCommandBarProgress` in the left zone. At or
below 1024px, where the bar stacks its zones, a count alone in the left
zone shares the acts' line, so the bar is no taller with it: the count at
the start, whole when the line holds it, the acts centred after it, the
count's words ending in an ellipsis (the whole in its tooltip) before the
acts take a line of their own. A clock note (`ClockNote`, below) alone in
the left zone does the same.

### One scroller per list

A list's scroller (`.list-table-scroll`, which `ListSurface` draws) is the
one box that scrolls between the list and its table, and the heads of its
table stick to its top edge, whatever class the table carries. A wrapper the
host's table brings (flowbite's `Table` wraps its table in
`div.relative.overflow-x-auto`) is drawn as a plain block there, so a host
writes flowbite's `Table` in a list as it is. A table inside a row (an
opened row's detail) keeps its heads with its row and its own scroller.
A table wider than the list scrolls sideways in the scroller and says so
with the house fade (`ListSurface` marks it with `scrollEdges`), leaving the
scroller's scrollbars whole.

A body cell keeps flowbite's `whitespace-nowrap`, so a cell holding free
text or a name made of words takes `.cell-wrap` (on the cell, on what it
holds, or as a `DataTable` column's `cellClass`): it wraps between words,
never inside one, at least `--gawdux-cell-wrap-min-width` (10rem) wide at a
desk. A figure, a stamp, a pill or an identifier takes no mark and keeps
one line.

```svelte
<TableBodyCell data-label="Device" class="cell-wrap">{device.name}</TableBodyCell>
```

A scroller places what it holds: the tab panel, a fill tab's scroll, a
list's scroller and `EditablePageScaffold`'s body are positioned, so a
control placed absolutely in them (flowbite's `Toggle` draws its checkbox
`sr-only`) moves with the content and its focus scrolls the scroller, never
the page's host, which clips without being a scroller (`.page-fill`).

### A register in a card

At widths up to 1024px, each field in a register card has its own row.
The value starts beside its label. Longer values wrap under their first
line. The label column shrinks on narrow cards. Selects, action groups
and a final cell with buttons use the full width below their labels.
This applies to both `.list-table-scroll` and `.responsive-card-table`
with the existing `data-label` and `data-card` attributes.

A table in a detail page's card that reads as cards on a phone
(`.responsive-card-table`) stands its cards the compact inset (8px) from
the card's edges on all four sides: under its header band, from its sides,
above its bottom edge. Every card's labels, a list's and a card's, are
ReadonlyField's (`.readonly-label`). An opened row's detail (a cell spanning
the columns, `data-card="detail"`, in a row of its own after its row) is
the lower part of its row's card: no gap above it, the card's edge and
bottom corners around it.

A row's name that is a link (`.row-link` in the `data-card="title"` cell)
heads its card at its text's height, in a list's cards and a card's alike.
Its 44px target is a hit area drawn by nothing that reaches into the card's
padding, so the card's next line stands 47px from its top, not 59px. The
row's own control (`data-card="end"`) and the buttons of other cells keep
their 44px.

### Native controls and flowbite's Toggle

The house loads no forms plugin; tokens.css holds the native controls it
draws (Forms):

- every native checkbox and radio takes the house blue checked
  (`--gawdux-control-accent`) and, in dark, the dark colour scheme, so no
  host sets `dark:[color-scheme:dark]` of its own;
- flowbite's `Toggle`, by rules keyed on its markup: off, its track is
  `--gawdux-toggle-track-off`, 3:1 or more from a card and from its knob in
  light and dark (WCAG 1.4.11); its focus ring shows for the keyboard only;
  its label places its checkbox, so no host sets `relative` on it.

### TimeField

A time of day on the 24-hour clock. A browser's time input cannot be held
to 24 hours (Chromium draws the reader's locale, "06:00 AM"), so a time is
`TimeField` in place of `<input type="time">`:

```svelte
<label for="opens" class="form-label">Opens</label>
<TimeField id="opens" name="opens" bind:value={window.start} bind:invalid minuteStep={15} />
```

`value` is "HH:MM" or empty, as a browser's time input gives it. It reads
"0600", "600", "6", "6:00", "6.00" and "18:30" as they are typed, takes
the value's shape once left, steps the part the caret is in with the arrow
keys (the hour, or the minutes by `minuteStep`; Page Up and Page Down the
hour), and once left with text that is not a time draws itself invalid and
says so under the field (`invalidText`; `invalid` is bindable, so a page
holds its save). It is a spin button labelled by the page's
`<label for={id}>` or by `label`, a 44px target on a touch pointer, and
`name` posts its value. `parseTime`, `stepTime`, `timeMinutes` and
`timeOfMinutes` are its reading, exported.

### DateField

A date a person types, as the house writes every date: "YYYY-MM-DD". A
browser's date input draws the reader's locale (Chromium shows "mm/dd/yyyy"
whatever the page's `lang`), so a date is `DateField` in place of
`<input type="date">`:

```svelte
<label for="due" class="form-label">Due</label>
<DateField id="due" name="due" bind:value={task.due} bind:invalid min="2026-01-01" onchange={save} />
```

`value` is "YYYY-MM-DD" or empty, as a browser's date input gives it. It
reads "2026-12-05", "2026-12-5", "2026/12/05", "2026.12.05" and "20261205"
as they are typed and takes the value's shape once left (or on Enter). It
never reads a date written day or month first ("12/05/2026"), whose order
depends on who wrote it, nor a day the month does not have. Text that is not
a date, or a date outside `min` to `max`, leaves the value empty and, once
left (or on Enter), draws the field invalid and says so under it
(`invalidText`, `rangeText`; `invalid` is bindable, so a page holds its
save); the same words fail the form's own check, so a form does not submit
it. `onchange` is a native change: it is called with the date once the
field settles on a new one (left, Enter, a day chosen in the picker), or
with '' when the text is cleared, never with text that is not a date.
Leaving a field the person did not type in changes nothing. A value the
page sets becomes the text ("2026-12-5" written back once as
"2026-12-05"; text that is not a date shown invalid and posted as
nothing). A field whose text is not a date already holds '', so setting ''
again changes nothing Svelte can see: a page's Reset calls the field's
`reset()` (`bind:this`), and a form's reset brings back the opening value.
The calendar button at the field's end ("Choose a date", `pickerLabel`)
opens the browser's own picker, which belongs to no form, and writes the
day chosen back (Clear clears it); where the browser cannot open it, the
focus goes to the field to type the date. The field is labelled by the
page's `<label for={id}>` or by `label`, the button is a 44px target at or
below 1024px and the field 44px tall on a touch pointer, and `name` posts
the value (only a date, nothing while disabled). In a `FormField`, pass its `errorId` as `describedBy` and its
`invalidClass` as `inputClass`, as for `TimeField`. With `fill` it spans
its container (a filter panel's or a form grid's cell, beside `w-full`
controls), its button still at the end. `parseDate` and
`dateInRange` are its reading, exported.

### An empty value

A missing value is drawn one way: `EmptyValue` with the host's placeholder
(a lone dash), or `.gawdux-empty-value` on a span holding it.

```svelte
<TableBodyCell data-label="Required by">
  {#if release.requiredBy}{release.requiredBy}{:else}<EmptyValue mark={BLANK} />{/if}
</TableBodyCell>
```

It draws a rule one em wide in the muted ink of an empty value
(`--gawdux-text-empty`) at the middle of the text's x-height, the same in
the body's face and a readout's monospace face (where a dash glyph sits
low and reads as an underscore); the mark stays in the text for a copy and
a screen reader. `ReadonlyField` draws its missing value this way when its
`emptyText` is a lone mark (`isEmptyValueMark`).

### A surface names its clock once

A surface (a page, a tab, a card, a report) names its zone once, where the
reader meets its times, and every time on it reads bare: no column head,
card label or phone card says "Eastern Time (Montreal)" again (the
rulebook's "A surface names its clock once"). Wrap the surface in
`ClockScope`, show each time with `Instant`, and place one `ClockNote`,
in one of three places.

In the command bar's left zone:

```svelte
<script lang="ts">
  import { ClockNote, ClockScope, DataTable, Instant, PageCommandBar } from 'gawdux/primitives';
  let { data } = $props();
</script>

<ClockScope zone={data.siteZone}>
  <DataTable title="Rollouts" {columns} rows={data.rollouts}>
    {#snippet cell(row, column)}
      {#if column.key === 'started'}<Instant at={row.startedAt} />{:else}{row[column.key]}{/if}
    {/snippet}
  </DataTable>
  <PageCommandBar><ClockNote /></PageCommandBar>
</ClockScope>
```

The page frame draws the bar outside the page; the bar's zones carry the
page's clock to what they hold, so the note and an `Instant` in the bar read
it. At or below 1024px the note shares the acts' line, so the bar is no
taller with it. A note in the bar draws the bar, so a page with no acts
names its clock in a header instead; on a tabbed page the note names its
tabs (`tab`), as an act does.

In a card's header, or a section's:

```svelte
<ClockScope zone={site.zone}>
  <CardContainer title="Last check-ins">
    <svelte:fragment slot="header"><ClockNote /></svelte:fragment>
    <ul slot="content">
      {#each checkIns as checkIn (checkIn.id)}
        <li>{checkIn.unit} <Instant at={checkIn.at} shape="time" /></li>
      {/each}
    </ul>
  </CardContainer>
</ClockScope>
```

At a table's head (`DataTable`'s `header`, or `ListSurface`'s `header`
slot):

```svelte
<ClockScope zone={site.zone}>
  <DataTable title="Departures" {columns} {rows}>
    {#snippet header()}<ClockNote />{/snippet}
    {#snippet cell(row, column)}
      {#if column.key === 'departed'}<Instant at={row.departedAt} shape="time" />{:else}{row.route}{/if}
    {/snippet}
  </DataTable>
</ClockScope>
```

`ClockNote` says "Times in Eastern Time (Montreal)" (`zoneWords`) in a
meta line's quiet type (`.gawdux-clock-note`, its ink
`--gawdux-clock-note-text`), on one line; `label` gives it the host's own
words. Where its place cannot hold those words it shows the longest of its
forms that fits whole, "Eastern Time (Montreal)", "Eastern Time", then
"ET" (`clockNoteForms`), never "Times in Eas…", since a phone cannot open
a tooltip; only its shortest form is ever cut with an ellipsis, and never
to the zone's abbreviation of the moment (EST, EDT). Its whole words stay
its text, its title and what a screen reader reads, and the server draws
them; in the page the form follows the room the note has, read again on a
resize and when a web font arrives, so one width shows one form. In a
card's header the title keeps its words: the note gives way through its
forms before the title wraps. It draws nothing outside a scope.

`Instant` takes `at` (an ISO string, a Date or epoch milliseconds) and a
`shape`: `time` ("17:55"), `datetime` ("2026-11-03 17:55", the default),
`stamp` ("2026-11-03 17:55:07") or `relative` ("3h ago", against `now`).
On the surface's clock it reads bare. It carries its zone's abbreviation
(`zoneAbbreviation`) when it is in another zone (`zone`), while the
surface's times straddle a change of offset, and outside any scope. Its
title is always its full stamp with its zone ("2026-11-03 17:55:07 EST"),
so a hover gives the zone of a bare time. A calendar date reads as its day
and a missing time as `EmptyValue` (`empty` is its mark).

```svelte
<!-- A vehicle in Vancouver on a Montreal page: "2026-11-03 14:55 PST". -->
<Instant at={vehicle.lastFixAt} zone={vehicle.zone} />
```

Times that straddle a change of the zone's offset (daylight saving) each
carry their abbreviation: "01:30 EDT" and "01:30 EST" are an hour apart.
The scope decides it from what the host gives it (`straddlesOffsetChange`):
the instants it shows, the range it shows, or the answer outright.

```svelte
<ClockScope zone={site.zone} times={rows.map((row) => row.at)}>
<ClockScope zone={site.zone} times={{ from: report.from, to: report.to }}>
<ClockScope zone={site.zone} straddles>
```

Scopes nest. An inner scope with its own `zone` (a card about a site
elsewhere) is another clock and takes its own note; an inner scope with no
`zone` keeps the outer clock and its note, and decides its straddle from
its own `times`.

A stamp that leaves the page (an export, a copy button) is
`formatAuditDateTimeText(at, { timeZone })`, which carries its zone.
`getSurfaceClock()` gives a component the surface's clock (`zone`,
`straddles`) for what it draws itself, a chart's axis. The helpers
(`zoneWords`, `clockNoteForms`, `zoneAbbreviation`,
`straddlesOffsetChange`, `formatInstant`, `instantOf`, `sameTimeZone`)
are in `gawdux/utils`.

A surface whose bare times no note names, or whose bare times straddle a
change, is caught two ways: in development the scope says so once in the
console, and `clockFaults` reads a rendered page for a host's DOM test.
Give it the whole document, since the bar is drawn outside the page:

```ts
render(DeparturesPage, { props });
expect(clockFaults()).toEqual([]);
```

### A register's filters on a phone

A register's filters are its query bar's one line: `ListQueryBar` with its
view pills (`quickFilters`, a `FilterPillRow`) and the filter button at the
line's end. The fields (`advancedFilters`) open from the button, under the
line, and the filters in force read as chips under it with Reset filters.
On a phone the search takes a line of its own and the pills scroll inside
what the button leaves; the pressed pill stays whole and clear of the fades
as the row mounts and when another is pressed (at once for a reader who
prefers reduced motion), and only the row scrolls, never the page. A register with no text search (a log filtered by
person, item and dates) gives the bar `search={false}`: no search box, the
pills start the line and take what the button leaves, so the button keeps
its end on one line at every width; `/` focuses nothing, and focus that
would go back to the search (Escape closing the panel, a filter removed,
the filters reset) goes to the filter button, or with none to the pressed
pill, or to the bar.
A date among the fields is a `DateField` with `fill`, as wide as the
`w-full` controls beside it.

A standing notice over the register (a word on what a column counts) stays
in the list's one feedback strip, under the bar and above the rows; the
house has no second place for it after the list. On a phone, give
`ListSurface` (or `ListPageScaffold`) `noticeCompact`: the notice reads in
a meta line's type in a tighter band, so it pushes the rows down less.

```svelte
<ListQueryBar search={false} {activeFilters} {onRemoveFilter} {onResetFilters}>
  {#snippet quickFilters()}<FilterPillRow {pills} {selected} {onSelect} />{/snippet}
  {#snippet advancedFilters()}
    <div><label for="from" class="form-label">From</label><DateField id="from" bind:value={from} fill /></div>
    <div><label for="to" class="form-label">To</label><DateField id="to" bind:value={to} min={from} fill /></div>
  {/snippet}
</ListQueryBar>
```

### A register's phone sort

At or below the compact width a register's rows read as cards and its
column heads are hidden. The list's toolbar then offers the register's sort:
"Sort by", one choice per key and direction, each order worded (A to Z,
latest first). Give `ListPageScaffold` (or `ListSurface`, or `FilterBar`
itself) the same sort its heads set, as a `ListSort`:

```svelte
<ListPageScaffold {pagination} sort={{ keys, field, direction, onsort }}>
```

A choice writes the sort at once, as a head's click does, through `onsort`;
it is not staged with the filters. The control stands under the filter row
and is not drawn above the compact width; a list in a tab with no filters
and no rail draws its toolbar for the sort only at the compact width.
`ListQueryBar`'s `sort` is the same sort in a query bar.
`registersWithoutPhoneSort` (`gawdux/utils`) accepts either, and lists a
register that sorts by its heads with neither, or with both. It reads each
register on its own: each list holding sortable heads, and the heads no
list holds, a snippet's heads read where it is drawn.

A register in a card has no toolbar: a table in a detail page's card that
reads as cards on a phone (its container takes `.responsive-card-table`),
where its heads are hidden too. It draws the same sort itself, above its
table. `DataTable` takes it as `sort`, beside what its heads take:

```svelte
<DataTable
  {columns}
  {rows}
  {sortField}
  {sortDirection}
  {onSort}
  sort={{ keys, field: sortField, direction: sortDirection, onsort }}
  className="responsive-card-table"
/>
```

A table the app writes out draws `ListPhoneSort` (`gawdux/primitives`) in
its container, above the table, where it stands on the cards' inset:

```svelte
<TableContainer fill={false} className="responsive-card-table">
  <ListPhoneSort sort={{ keys, field, direction, onsort }} />
  <Table>…</Table>
</TableContainer>
```

`registersWithoutPhoneSort` accepts a `ListPhoneSort` that takes the sort
for the heads it serves (and lists a toolbar of the same register that
takes it too). A `DataTable` is a register of its own, or its list's when
a list holds it. One that sorts by its heads (`onSort`) and reads as cards
(`responsive-card-table` written out in its own `className` or in the class
of an element around it; a class given as an expression is not read) is
listed when it takes no `sort` and no toolbar of its register does: the
list holding it, or a `ListPhoneSort`, `ListQueryBar` or `FilterBar` above
it that serves no other register. One that takes `sort` is listed when such
a toolbar takes the sort too (two phone sorts), and when it does not read
as cards and no list holds it, where "Sort by" would stand above heads that
are still drawn. A table whose heads are sorted by another file's toolbar
is listed as heads sorted elsewhere, as hand-written heads are.

A card's cell is as tall as what it holds. A row height set for the app's
tables (`--gawdux-table-row-height`) is a table row's least height
wherever the table stays a table, a phone included; where it reads as cards
the card rule gives every cell its own height, so a value with a second
line never draws over the next line of its card, and an app needs no rule
of its own for it.

A key says its own orders. Each kind has its words (text "A to Z" and "Z to
A", a date "latest first" and "earliest first", a number "highest first"
and "lowest first"), and a key gives its own in their place:

```ts
const keys: ListSortKey[] = [
  { key: 'name', label: 'Name' },
  { key: 'seen', label: 'Last seen', order: 'date' },
  {
    key: 'health',
    label: 'Health',
    order: 'sequence',
    words: { asc: 'best first', desc: 'worst first', first: 'desc' }
  }
];
```

The phone sort then offers "Health: worst first" and "Health: best first",
the order named by `first` leading (the kind's own first order when it
names none: ascending for text and a sequence, descending for a date and a
number). A `sequence` key is the app's own order, so it always gives its
words; with none it reads "first to last" and "last to first" (it read "in
order" and "in reverse order" before 0.46.0) and is reported:
`unwordedSequenceSorts(source, file)` (`gawdux/utils`) lists every sequence
key a source writes with no words, a reader for the house rule runner
(`rules.findings(unwordedSequenceSorts)`): it reads code, never a page's
words or a string's, passes a type, and reads any other object written with
`order: 'sequence'` as a sort key, so one that is none is allowed in the
runner with its reason; and `listSortKeyFaults(keys)`
(`gawdux/primitives`) reads the keys themselves: a sequence key with no
words, a blank word, and two orders that read the same.
`listSortWords(keys, field, direction)` gives one order's words.

## The house rules

[docs/UI_UX_PRINCIPLES.md](docs/UI_UX_PRINCIPLES.md) is the rulebook: every
house rule in plain words (the page frame, the inset, shadows, edges in
light and dark, icons, cards, registers on a phone, the phone sort, tabs,
the header, the command bar, decisions, errors, dates and the plain-language
rule), each with the part of this library that owns it and the reader that
holds it. It names no product. An app keeps a rulebook of its own only for
what it alone has.

### The runner

`createHouseRules` (`gawdux/test-support`, Node only) walks a tree's
sources, applies a reader to every file and answers what it found by file.
A clean tree answers `{}`, so a host's guard is one line a rule:

```ts
import { createHouseRules } from 'gawdux/test-support';
import { surfaceShadows, vanishingDarkEdges, plainLanguageFaults } from 'gawdux/utils';

const rules = createHouseRules(path.resolve('src'), { exclude: [/^routes\/marketing\//] });

expect(rules.findings(vanishingDarkEdges)).toEqual({});
expect(
  rules.findings((source, rel) => plainLanguageFaults(source, rel), {
    only: /\.svelte$|-copy\.ts$/,
    allow: { 'lib/Glossary.svelte': { finding: /^surface:/, why: 'the glossary defines the word' } }
  })
).toEqual({});
expect(
  rules.counted((source) => surfaceShadows(source), {
    'lib/components/LanguageMenu.svelte': { count: 1, what: 'the open language menu' }
  })
).toEqual({});
```

- `houseRuleFiles(root, options)` is the walk: every `.svelte`, `.css` and
  `.ts` file under the root in path order, with `node_modules`, declaration
  files and tests left out (`extensions`, `exclude`, `tests`).
  `createHouseRules` also takes sources already read.
- `findings(read, { only, allow })`: `only` names the files a rule reads.
  `allow` is the exceptions by file, each with its reason: a reason alone
  allows every finding of the file, `{ finding, why }` the findings the
  pattern matches, and a file may hold several. An exception with a reason
  shorter than ten characters, one that allows nothing the reader found,
  a file listed with no exception left (`[]`), and one for a file that is
  not read are findings themselves, so an allowlist never outlives what it
  allowed.
- A reader whose second argument is the file's path is passed as it stands
  (`rules.findings(hostChoiceChrome)`, which reads a `.css` file as a
  stylesheet). One that takes options is wrapped:
  `rules.findings((source) => tabIconFaults(source, { meanings }))`.
- `counted(read, allowed)`: what each file may hold of something counted
  (a shadow), with what it is. A file with another number, a file with none
  allowed, and an entry that is stale or says nothing are findings.
- `phoneSorts(headsElsewhere)`: `registersWithoutPhoneSort` over every
  component but the files listed, each with why. A listed file must still
  need its exception, and the list allows it one finding only, heads with
  no toolbar of its own: a listed file whose own toolbar takes no sort, or
  that draws a phone sort of its own, is still reported. The file named as
  its `bar` must be clean and take the sort, a `ListQueryBar`'s or a list
  toolbar's (`takesPhoneSort`).
- `layoutResets()`: the routes that leave their layout (`+page@`,
  `+layout@`), for a host to list with why.
- `source(rel)` and `has(rel)` answer one file, `files` all of them.

The readers a host's guard used to keep for itself are in `gawdux/utils`
with the rest: `stockCaptions` (a pane header's second line that stands in
for a missing value), `hostChoiceChrome` (a host's own condition, class or
edge on the saved views rail or the pill track), `editModesWithoutDiscards`
(an edit mode that does not say whether Cancel would discard input),
`tabActsOutsideTabHost` (a bar action that names its tab beside the scaffold,
in a file that publishes no tab host), `paddedTabColumns` and
`tabIconFaults`.

This library holds its own sources with the runner
(`tests/house-surface-rules.test.ts`, `tests/house-rules-runner.test.ts`),
and `tests/rulebook.test.ts` holds the rulebook to the code: every reader is
named in it, every token, class and export it names exists, and every
section ends by saying how its rule is held. Only a section with a "Guard:"
line is checked by a reader; the rest is the owner's or held by review.

### The tab icon table

A tab is an icon and its label, and one meaning has one icon on every strip.
`TAB_ICONS` (`gawdux/primitives`) is the base table, keyed by the label a
tab shows: Content, Workflow, Process, Access, Automation, History, Versions,
Details, Overview, Security, Roles, Members, Bots, Invitations, Organization,
Departments, Modules, Types, Folders, Workflows, Usage, Settings, Configs,
Knowledge and Skills. An app extends it and names its tabs from its own
table:

```ts
import { extendTabIcons } from 'gawdux/primitives';
import { BellOutline } from 'flowbite-svelte-icons';

export const APP_TAB_ICONS = extendTabIcons({ Alerts: BellOutline });
```

```svelte
<TabTitle slot="title" icon={APP_TAB_ICONS.History} label="History" />
```

`extendTabIcons` refuses, by name, a meaning the base holds given another
icon, unless the app names it with its reason. An app whose strips already
draw a base meaning another way keeps its own icon so:

```ts
export const APP_TAB_ICONS = extendTabIcons(
  { Alerts: BellOutline, Overview: GridOutline },
  { replaces: { Overview: 'the grid is this app\'s overview on every page' } }
);
```

A replacement with no reason (under ten characters), one for a meaning the
base does not hold and one that takes the base's icon after all are refused
too, so the list never outlives what it replaced. `viewerTab(id, label, { afterVersions, count, icons })` builds a
document viewer's extra tab with the icon its label has, and
`VIEWER_TAB_ICONS` is the viewer's own Content and Versions.
`tabIconFaults(source, { meanings, table })` (`gawdux/utils`) lists a
`TabTitle` with no icon and one whose label the table knows that takes its
icon from anywhere else; `table` is the name of the app's table
(`'APP_TAB_ICONS'`), `meanings` its keys. The shorthand `{icon}` is an icon
given (and, for a meaning the table knows, not the table's); a tag that
takes a spread is judged only on what it writes out; the table's icon is
read however its brackets are spaced and with a trailing `as`.

## Development Workflow

### Knowledge administration

`AiKnowledgePanel` from `gawdux/admin` takes a loaded model and complete host
actions. It retains the existing master-detail geometry, explicit name/description
draft, inline removal confirmations, pending-write navigation block, abortable
resource search and text-upload selection. A same-selection refresh preserves
unsaved input; only a new source projection supersedes locally settled source rows.
Resource results are ordered by the host, and stale or aborted requests cannot
replace the current picker.

The host supplies limits, supported upload types and validation, source eligibility,
status/version/last-good captions, disclosure, API effects and error messages.
The panel does not fetch, authorize, invent a revision protocol or run ingestion.
Full knowledge-base row subtypes survive mutation callbacks; knowledge, source and
resource IDs keep their supplied string or number identity. Apply successful source
responses locally before requesting the host's focused refresh.

Bind `editorDirty` and `editorBusy` to the existing host navigation guard; delegate
its command-bar create action to the component's `openCreate()`. Route approval
and discard decisions remain host-owned. Used-by links are already-authorized
native href intents, preserving modified and middle-click navigation. A null usage
capability renders no pretend connections, and an optional history snippet renders
only host-authorized history. A null model renders no panel or substitute storage.

### Skills administration

`AiSkillsPanel` from `gawdux/admin` takes one loaded `AiSkillsPanelModel` and
one complete `AiSkillsPanelActions` adapter. It preserves the skill rail/detail
layout, search, inline dependent-revoke confirmation, parameter working copy,
captured revision, stale reload, optimistic knowledge connections and host-rendered
preview. Blank required fields are setup hints, not additional rejection rules.

The host supplies navigation/discard decisions, API calls, error classification,
the authoritative grant result and the same preview renderer used by its runtime.
Its settings/binding adapters own any focused refresh; a refresh must not turn an
already successful mutation into a failed save. A same-selection refresh never
silently replaces the working draft or its captured revision.

Bind `settingsDirty` and `editorBusy` into the host's existing navigation guard.
Navigation approval and route formatting stay in the host. An optional `history`
snippet renders already-authorized host history, and `guideId` is host-supplied.
Knowledge IDs retain their supplied string or number identity. Only explicitly
live tools are called live; an unavailable tool may carry a host `statusLabel`.
A null model renders no pretend capability. Hosts without skills/knowledge storage
should hide the optional entry rather than fabricate an empty registry.

A host that vendors gawdux as a local `file:` dependency resolves it either to `../<gawdux>/src/lib/...` through Vite dev aliases for HMR, or to `dist` for build/package verification.

```bash
npm run check     # svelte-check
npm run test      # vitest
npm run package   # build dist/ for consumers
```

Rebuild the package (`npm run package`) before a consumer's build depends on a source change. Routine source/type changes are picked up through the host's Vite/HMR loop without a rebuild; reinstall in the host only when `dependencies` or the `exports` map change.

### Geometry tests

`gawdux/test-support` is the harness for tests that hold a geometry: the
markup a component renders on the server, set in headless Chromium with the
stylesheets the app ships (its Tailwind entry compiled for the classes the
markup uses, the tokens with it, and each component's scoped rules), at the
viewport the test names: 360, 390, 900 and 1440 (`GEOMETRY_WIDTHS`), light and
dark. Where a press sets the geometry (a menu opened under its button), the
component itself runs in the page (`clientBundle`, `mountAt`).

```ts
import { createGeometry, geometrySkipReason, boxes, openAt, componentStylesheets } from 'gawdux/test-support';

const geometry = createGeometry({
  root,                                   // the repository: node_modules resolve from it
  stylesheet: path.join(root, 'src/app.css'),
  stylesheetImports: { 'gawdux/styles/tokens.css': tokensFile },
  libraries: { gawdux: gawduxRoot },      // resolved through each package's exports
  aliases: { $lib: path.join(root, 'src/lib') }
});
const browser = await geometry.launch();
```

It is Node only and needs `playwright-core`, `esbuild` and
`@tailwindcss/node` beside the test runner (optional peers). It launches an
installed headless shell whose revision is the one the installed
`playwright-core` expects, so a newer core never drives an older shell;
`GAWDUX_GEOMETRY_CHROMIUM` names a person's own Chromium in its place.
`launch()` throws, saying why, when there is none. This library's own
geometry tests (`tests/*.geometry.test.ts`) skip on a machine with no such
Chromium and print the reason (`geometrySkipReason`); `playwright-core` is
pinned to the release whose shell they were measured in.

## Releases

Releases use an annotated `v<version>` Git tag. The tagged commit includes
the version in `package.json` and `package-lock.json`, consumer migration
notes in `CHANGELOG.md`, and regenerated `dist/` files. A Git tag is separate
from publishing to the npm registry.

After `npm ci`, run `npm run check`, `npm test`, and `npm run package`.
Inspect `npm pack --dry-run` to confirm the package includes its declared
entry points and excludes tests. Repeating `npm run package` should leave
the tracked distribution unchanged. Commit those reviewed files, create
the annotated tag, and push the commit and tag together.

Consumers moving from 0.6.x to 0.7.0 should read the removed-prop migrations
and layout notes in [CHANGELOG.md](CHANGELOG.md).

## License

MIT (see [LICENSE](LICENSE)).

## Validation presentation

`gawdux/validation` exports `ValidationRunReport`, `SignatureCommandSurface`
with `signatureStatement`, and `ManualObservationCommandSurface`. Hosts pass
authorized view models and own all writes, credential checks, review policy
and evidence links.

- `ValidationRunReport` reads an execution: its cases with their results,
  each step with what was observed and its captures, the requirements each
  case covers and the execution's identity. Optionally, a manual case's
  recorded observation (`ValidationCaseView.manual`: what was observed, by
  whom, when) follows its steps, withheld with them; and a case the host lets
  the reader complete (`canComplete`) offers "Record manual observation" when
  the host passes `onmanual`. A report with neither reads as it did without
  them.
- `ManualObservationCommandSurface` is the drawer that action opens: what
  was observed and an explicit Pass or Fail, Cancel and Save observation in
  the command bar. It hands the case, the revision the reader saw, the
  observation and the result to `oncomplete`, holds still while the promise
  runs, and shows a refusal inside the drawer, focus back on the
  observation. A save holds its case: opened for another case meanwhile,
  the drawer stays on the case being saved until the save ends.
- `SignatureCommandSurface` is the sign drawer: the statement
  (`signatureStatement({ step, subject, meaning })`), what follows from the
  signature, the signer, the password each time, a reason, a `fields` slot
  for what the signature carries, Cancel and the confirm in the command bar.
  It hands the password and the reason to `onconfirm`; the host's signature
  service checks the password and records the signature, and a refused
  password (`errorReason` "password_incorrect") marks the field.
  With `quick` it asks no password: the signer is the signed-in person, the
  drawer is the confirmation alone (the statement, what follows, who signs,
  and a reason only when `reasonMin` is above 0), and `onconfirm` is given an
  empty password. The host chooses which decisions are signed that way and
  records in its signature service that the signer was known by their
  session.

A runnable synthetic protocol preview is provided by the platform reference app.
The components do not infer permission from a displayed status or sign a record.
