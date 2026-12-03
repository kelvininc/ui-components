# _<kv-radio-list>_



<!-- Auto Generated Below -->


## Usage

### React

```tsx
import React from 'react';

import { KvRadioList } from '@kelvininc/react-ui-components/client';

const RadioListExample: React.FC = () => {
	return (
		<>
			{/* Default */}
			<KvRadioList options={options} onOptionSelected={onOptionSelected} />

			{/* With label */}
			<KvRadioList required label="Select an option" options={options} onOptionSelected={onOptionSelected} />

			{/* With disabled option */}
			<KvRadioList options={optionsWithDisabled} disabledOptions={disabledOptions} onOptionSelected={onOptionSelected} />

			{/* With selected option */}
			<KvRadioList options={options} selectedOption={2} onOptionSelected={onOptionSelected} />
		</>
	);
};

```



## Properties

| Property               | Attribute          | Description                                                                                                                                    | Type                                              | Default     |
| ---------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `accessibleLabel`      | `accessible-label` | Names the radio group without rendering text. Takes precedence over the visible label.                                                         | `string`                                          | `undefined` |
| `disabledOptions`      | `disabled-options` | (optional) The options to show up as disabled                                                                                                  | `{ [x: string]: boolean; [x: number]: boolean; }` | `undefined` |
| `invalid`              | `invalid`          | When true, reports a validation error on the radio group.                                                                                      | `boolean`                                         | `undefined` |
| `label`                | `label`            | (optional) Form field label                                                                                                                    | `string`                                          | `undefined` |
| `options` _(required)_ | `options`          | (required) The configuration for the buttons to render                                                                                         | `Omit<IRadioListItem, "skipTabStop">[]`           | `undefined` |
| `required`             | `required`         | (optional) Form field required                                                                                                                 | `boolean`                                         | `false`     |
| `selectedOption`       | `selected-option`  | (optional) The desired selected option                                                                                                         | `number \| string`                                | `undefined` |
| `testId`               | `data-test-id`     | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. | `string`                                          | `undefined` |


## Events

| Event            | Description                      | Type                            |
| ---------------- | -------------------------------- | ------------------------------- |
| `optionSelected` | Emits when an option is selected | `CustomEvent<number \| string>` |


## Methods

### `setFocus(canFocus?: () => boolean) => Promise<void>`

Focuses the selected enabled radio, or the first enabled radio when none is selected.

#### Parameters

| Name       | Type            | Description                                                                 |
| ---------- | --------------- | --------------------------------------------------------------------------- |
| `canFocus` | `() => boolean` | Optional live check; returning false cancels focus after queued invocation. |

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part                | Description                      |
| ------------------- | -------------------------------- |
| `"item"`            | Each radio-list item host        |
| `"item-label"`      | Each item's visible label        |
| `"items-container"` | The container for the list items |


## Dependencies

### Depends on

- [kv-form-label](../form-label)
- [kv-radio-list-item](../radio-list-item)

### Graph
```mermaid
graph TD;
  kv-radio-list --> kv-form-label
  kv-radio-list --> kv-radio-list-item
  kv-radio-list-item --> kv-radio
  kv-radio-list-item --> kv-link
  kv-radio --> kv-icon
  kv-link --> kv-icon
  style kv-radio-list fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


