# _<kv-select>_

<!-- Auto Generated Below -->


## Usage

### React

```tsx
import React, { useState } from 'react';
import { KvSelect, KvSelectOption } from '@kelvininc/react-ui-components/client';

export const KvSelectExample: React.FC = () => {
	// The search text field is controlled: keep `searchValue` in sync with `searchChange`
	const [searchValue, setSearchValue] = useState<string>();

	return (
		<KvSelect searchable={true} searchValue={searchValue} onSearchChange={({ detail }) => setSearchValue(detail)} selectionClearable={true}>
			<KvSelectOption label="Option 1" value="option1" togglable={true}></KvSelectOption>
			<KvSelectOption label="Option 3" value="option3" togglable={true}></KvSelectOption>
		</KvSelect>
	);
};
```



## Properties

| Property                | Attribute                 | Description                                                                                                                                    | Type      | Default                 |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------- |
| `clearSelectionLabel`   | `clear-selection-label`   | (optional) The clear search action text                                                                                                        | `string`  | `CLEAR_SELECTION_LABEL` |
| `hasLabelContent`       | `has-label-content`       | (optional) If `true` the header label section is forced to be visible                                                                          | `boolean` | `false`                 |
| `maxHeight`             | `max-height`              | (optional) The dropdown's max-height                                                                                                           | `string`  | `undefined`             |
| `maxWidth`              | `max-width`               | (optional) The dropdown's max-width                                                                                                            | `string`  | `undefined`             |
| `minHeight`             | `min-height`              | (optional) The dropdown's min-height                                                                                                           | `string`  | `undefined`             |
| `minWidth`              | `min-width`               | (optional) The dropdown's min-width                                                                                                            | `string`  | `undefined`             |
| `searchPlaceholder`     | `search-placeholder`      | (optional) The list search text field placeholder                                                                                              | `string`  | `undefined`             |
| `searchValue`           | `search-value`            | (optional) The search value on the list. The search text field is controlled: when `searchable`, update it from `searchChange`                 | `string`  | `undefined`             |
| `searchable`            | `searchable`              | (optional) If `true` the list has a search text field                                                                                          | `boolean` | `false`                 |
| `selectAllLabel`        | `select-all-label`        | (optional) The selection all action text                                                                                                       | `string`  | `SELECT_ALL_LABEL`      |
| `selectionAll`          | `selection-all`           | (optional) If `true` the list has an action to select all items                                                                                | `boolean` | `false`                 |
| `selectionAllEnabled`   | `selection-all-enabled`   | (optional) If `true` the selection action is enabled                                                                                           | `boolean` | `undefined`             |
| `selectionClearEnabled` | `selection-clear-enabled` | (optional) If `true` the list can be cleared                                                                                                   | `boolean` | `undefined`             |
| `selectionClearable`    | `selection-clearable`     | (optional) If `true` the list has an action to unselect all items                                                                              | `boolean` | `false`                 |
| `testId`                | `data-test-id`            | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. | `string`  | `undefined`             |


## Events

| Event            | Description                                                | Type                  |
| ---------------- | ---------------------------------------------------------- | --------------------- |
| `clearSelection` | Emitted when the user clears the selected items            | `CustomEvent<void>`   |
| `searchChange`   | Emitted when the user interacts with the search text field | `CustomEvent<string>` |
| `selectAll`      | Emitted when the user clicks on the all items              | `CustomEvent<void>`   |


## Methods

### `focusSearch() => Promise<void>`

Focuses the search text field

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part        | Description                                                                        |
| ----------- | ---------------------------------------------------------------------------------- |
| `"header"`  | The header container with the search, the selection actions and the header labels. |
| `"options"` | The container of the options.                                                      |
| `"select"`  | The select container.                                                              |


## CSS Custom Properties

| Name                        | Description                |
| --------------------------- | -------------------------- |
| `--select-background-color` | Select background color.   |
| `--select-border`           | Select border style.       |
| `--select-border-radius`    | Select border radius.      |
| `--select-inner-border`     | Select inner border style. |
| `--select-max-height`       | Select maximum height.     |
| `--select-max-width`        | Select maximum width.      |
| `--select-min-height`       | Select minimum height.     |
| `--select-min-width`        | Select minimum width.      |


## Dependencies

### Used by

 - [kv-select-multi-options](../select-multi-options)

### Depends on

- [kv-search](../search)
- [kv-action-button-text](../action-button-text)

### Graph
```mermaid
graph TD;
  kv-select --> kv-search
  kv-select --> kv-action-button-text
  kv-search --> kv-text-field
  kv-text-field --> kv-tooltip
  kv-text-field --> kv-form-label
  kv-text-field --> kv-icon
  kv-text-field --> kv-dirty-dot
  kv-text-field --> kv-badge
  kv-text-field --> kv-form-help-text
  kv-tooltip --> kv-portal
  kv-tooltip --> kv-tooltip-text
  kv-dirty-dot --> kv-icon
  kv-form-help-text --> kv-icon
  kv-action-button-text --> kv-action-button
  kv-action-button-text --> kv-icon
  kv-select-multi-options --> kv-select
  style kv-select fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


