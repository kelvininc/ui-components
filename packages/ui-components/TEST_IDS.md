# Test IDs

Components derive stable test ids for their internal elements from one attribute that you set on the host. This page is the contract: every id listed here is public API, and renaming or removing one is a breaking change.

## The convention

1. **You name the host.** Set `data-test-id="<id>"` on the component. The library never invents a host id.
2. **The component derives its internals** as `<id>-<part>`, and collection items as `<id>-<part>-<key>`.
3. **Ids chain through composition.** When a component renders another kv component, it gives that child `<id>-<part>` as its host id, and the child derives its own parts from it: `<wizard>-footer-next`.
4. **Portals keep the link.** Content moved into `kv-portal` (dropdown lists, tooltips, toggle-tips) still carries ids derived from the component that opened it.
5. **No id, no attributes.** Without a host id, nothing is added to the DOM.
6. **Explicit wins.** An item's own `customAttributes['data-test-id']` replaces its derived id. It stays where it lands today (the item's inner element) and no derived id is added for that item.
7. **Ids follow changes.** Setting the host attribute after the first render, or changing it, updates every derived id.

Keys are lowercased and every character outside `[a-z0-9-_.]` becomes `-`, so the option `Europe/Lisbon` becomes `option-europe-lisbon`. Items with a stable key use it (option value, tab key, option id); items without one use their 0-based index.

Two rules keep every id unique:

- **An item keyed by a string derives nothing inside it.** A key can contain `-`, so an id inside the item, such as `option-pump` + `-checkbox`, could equal another item's id, such as `option-pump-checkbox`. Target what's inside an item through its id instead: `[data-test-id="asset-option-pump"] kv-checkbox`. Items keyed by their index (description list rows, calendars) keep their inner ids, because an index can't contain `-`.
- **Keys that slugify to the same value get no derived id.** If one list has both `Pump` and `pump`, neither option gets `option-pump`, since that id would name two options. Give those items explicit ids through `customAttributes['data-test-id']` where the component supports it.

### Setting the id

```html
<kv-wizard data-test-id="connection-wizard"></kv-wizard>
```

```tsx
<KvWizard data-test-id="connection-wizard" steps={steps} currentStep={0} />
```

In React, pass the `data-test-id` attribute. Components also expose a `testId` property that mirrors it, but setting `testId` directly does not put `data-test-id` on the host element.

### Forwarded ids

Some components are a thin shell around another kv component. These pass their own id through instead of chaining a new part, so their ids share one flat namespace: a single select dropdown's native input is `<id>-input` and its list is `<id>-list`, not `<id>-dropdown-trigger-input`. The shell never copies its id onto the inner host, because a selector matching two elements fails Playwright's strict mode. Forwards are marked **fwd** in the table below.

## Selectors

Playwright's CSS engine pierces open shadow roots, so a plain attribute selector reaches internal elements:

```
[data-test-id="connection-wizard-footer-next"]
[data-test-id="connection-wizard-footer-next"]:not([disabled])
[data-test-id="asset-option-pump-a"]
```

- Every derived id is unique within a component tree, so strict mode is safe. See the two rules above for how keys stay unambiguous.
- Buttons (`kv-action-button-text`, `kv-action-button-icon`) reflect `disabled` on their host, so `:not([disabled])` works on the derived id.
- Option lists are virtualized: only the rows in view exist in the DOM. Search or scroll before targeting an option far down the list.
- Tooltip and toggle-tip content exists only while it is shown.

## Derived ids

`·` stands for the host id.

### Wizard

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-wizard` | `·-header`, `·-content`, `·-footer` | chains to wizard-header and wizard-footer |
| `kv-wizard-header` | `·-title`, `·-description`, `·-tip` (+ `·-tip-trigger`, `·-tip-content`) | `tip` chains to toggle-tip |
| `kv-wizard-footer` | `·-cancel`, `·-previous`, `·-next`, `·-complete`, `·-step-<index>`, `·-step-counter` | **fwd** to step-bar |
| `kv-step-bar` | `·-step-<index>`, `·-step-counter` | 0-based index; each step reflects `enabled` |

So a wizard with host id `w` has `w-header-title`, `w-content`, `w-footer-next`, `w-footer-complete`, `w-footer-step-2`.

### Dropdowns and selects

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-text-field` | `·-input`, `·-action`, `·-label`, `·-help-text` | `input` is the native input; `action` is the right action icon |
| `kv-search` | `·-input`, `·-action`, `·-label`, `·-help-text` | **fwd** to text-field; `action` is the clear icon |
| `kv-dropdown-base` | `·-list` | on the list container moved into `kv-portal` |
| `kv-dropdown` | `·-input`, `·-action`, `·-label`, `·-help-text`, `·-list` | **fwd** to its trigger text-field and to dropdown-base; `action` is the arrow |
| `kv-select` | `·-search` (+ `·-search-input`, `·-search-action`), `·-select-all`, `·-clear` | `clear` is the clear selection button |
| `kv-select-create-option` | `·-input`, `·-action`, `·-label`, `·-help-text`, `·-confirm`, `·-cancel` | **fwd** to its text-field |
| `kv-select-multi-options` | `·-option-<value>`, `·-create-option`, `·-create-form` (+ `-input`, `-confirm`, `-cancel`), and the select ids | **fwd** to select; options accept `customAttributes` |
| `kv-single-select-dropdown` | `·-input`, `·-action`, `·-label`, `·-help-text`, `·-list`, `·-search`, `·-search-input`, `·-search-action`, `·-select-all`, `·-clear`, `·-option-<value>`, `·-create-option`, `·-create-form-*` | **fwd** to dropdown and select-multi-options |
| `kv-multi-select-dropdown` | same as single select, without `create-*` | **fwd** to dropdown and select-multi-options |

### Lists and toggles

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-radio-list` | `·-label`, `·-item-<optionId>` | |
| `kv-tab-navigation` | `·-tab-<tabKey>` | tabs accept `customAttributes` |
| `kv-toggle-switch` | `·-option-<value>` | options accept `customAttributes` |
| `kv-toggle-button-group` | `·-option-<value>` | buttons accept `customAttributes` |

### Form inputs

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-checkbox` | `·-input`, `·-label` | **fwd** to radio |
| `kv-radio` | `·-input`, `·-label` | `input` is the click target; there is no native input |
| `kv-switch-button` | `·-input` | the toggle; there is no native input |
| `kv-text-area` | `·-input`, `·-counter` | `input` is a contentEditable element |
| `kv-range` | `·-input`, `·-value`, `·-min`, `·-max` | `input` is the native range input |
| `kv-inline-editable-field` | `·-edit`, `·-confirm`, `·-cancel` | `edit` goes on your slotted element unless it has its own id, and only while the field is enabled; the buttons exist only while editing |

### Time pickers

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-calendar` | `·-prev`, `·-next`, `·-title`, `·-day-<yyyy-mm-dd>` | days of the shown month only |
| `kv-date-time-input` | `·-input`, `·-action`, `·-label`, `·-help-text` | `action` is the right icon |
| `kv-absolute-time-picker` | `·-back`, `·-from`, `·-to`, `·-date`, `·-calendar-0`, `·-calendar-1` (+ their own ids) | `date` is single mode; calendar 0 has `prev`, calendar 1 has `next` |
| `kv-absolute-time-picker-dropdown` | `·-input`, `·-action`, `·-label`, `·-help-text`, `·-list`, `·-absolute-*`, `·-cancel`, `·-apply` | **fwd** to dropdown |
| `kv-absolute-time-picker-dropdown-input` | `·-list`, `·-from-*`, `·-to-*`, `·-date-*`, `·-calendar-<index>-*` | **fwd** to dropdown-base; the open/close toggle is `·-to-action` (`·-date-action` in single mode) |
| `kv-relative-time-picker` | `·-option-<value>`, `·-custom-interval`, `·-timezone`, `·-timezone-dropdown` (+ `-input`, `-list`, `-option-<tz>`) | e.g. `·-option-last-24-h`, `·-timezone-dropdown-option-europe-lisbon` |
| `kv-time-picker` | `·-input`, `·-action`, `·-label`, `·-help-text`, `·-list`, `·-relative-*`, `·-absolute-*`, `·-calendar-toggle` (+ `-input`), `·-cancel`, `·-apply` | **fwd** to dropdown |

### Feedback, tips and misc

| Component | Derived ids | Notes |
| --- | --- | --- |
| `kv-modal` | `·-close`, `·-header`, `·-title`, `·-content`, `·-overlay` | |
| `kv-alert` | `·-close`, `·-title`, `·-description` | slotted actions are yours to tag |
| `kv-toaster` | `·-close`, `·-message` | slotted actions are yours to tag |
| `kv-tooltip` | `·-content` | in `kv-portal`, while shown |
| `kv-toggle-tip` | `·-trigger`, `·-content` | `content` is in `kv-portal` |
| `kv-action-button-split` | `·-main`, `·-menu` | |
| `kv-breadcrumb` | `·-item-<index>` | |
| `kv-copy-to-clipboard` | `·-icon`, `·-tooltip` (+ `·-tooltip-content`) | the host is the click target |
| `kv-virtualized-list` | `·-item-<key>` | key from `getItemKey` |
| `kv-description-list` | `·-item-<index>`, `·-item-<index>-title`, `·-item-<index>-description`, `·-item-<index>-copy-*`, `·-item-<index>-tip-*` | |

### Components without derived ids

These have nothing inside to target, or their host already is the target. They still carry any id you, or a parent, set on the host: icon, illustration, illustration-message, loader, badge, dirty-dot, form-label, form-help-text, tag, tag-status, state-indicator, info-label, action-button, action-button-text, action-button-icon, select-option, radio-list-item, tab-item, toggle-button, time-picker-select-option, calendar-day, step-indicator, step-progress-bar, breadcrumb-list, breadcrumb-item, link, input-wrapper, tooltip-text, portal, select-shortcuts-label.

## Adding test ids to a component

- Add `@Prop({ attribute: 'data-test-id' }) testId?: string;` with the same description the other components use, and extend the component interface with `ITestId`. The attribute must be the string literal: Stencil ignores a constant there, and `utils/testing/test-id-prop.spec.ts` fails if a component uses one.
- Spread `getTestIdAttributes(this.testId, '<part>')` (or `getItemTestIdAttributes` for items with `customAttributes`) from `utils/test-id.helper.ts`. Never build ids by hand.
- Name parts by role, in kebab-case, reusing existing names for the same role: `close`, `clear`, `input`, `list`, `option-<key>`, `confirm`, `cancel`.
- Add the ids to this page and cover them in the component spec.
