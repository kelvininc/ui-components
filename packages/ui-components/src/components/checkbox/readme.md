# kv-checkbox



<!-- Auto Generated Below -->


## Usage

### React

```tsx
import React from 'react';

import { KvCheckbox } from '@kelvininc/react-ui-components/client';

export const RadioExample: React.FC = () => (
	<>
		{/*-- Default --*/}
		<KvCheckbox />

		{/*-- Checked --*/}
		<KvCheckbox checked />

		{/*-- Disabled --*/}
		<KvCheckbox disabled />

		{/*-- Inderterminated --*/}
		<KvCheckbox indeterminate />
	</>
);
```



## Properties

| Property                        | Attribute                         | Description                                                                                                                                    | Type                                           | Default                |
| ------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------- |
| `accessibleDescriptionElements` | `accessible-description-elements` | Elements describing the checkbox, including help in an ancestor tree. Clear with an empty array.                                               | `readonly Element[]`                           | `undefined`            |
| `accessibleLabel`               | `accessible-label`                | (optional) Accessible name, for when the checkbox has no visible label (e.g. a table's row selector). Defaults to `label`                      | `string`                                       | `undefined`            |
| `checked`                       | `checked`                         | (optional) If `true` the checkbox is with checked state. Default: false                                                                        | `boolean`                                      | `false`                |
| `disabled`                      | `disabled`                        | (optional) If `true` the checkbox is with disabled state. Default: false                                                                       | `boolean`                                      | `false`                |
| `indeterminate`                 | `indeterminate`                   | (optional) If `true` the checkbox is with indeterminate state, reported to assistive tech as mixed. Default: false                             | `boolean`                                      | `false`                |
| `label`                         | `label`                           | (optional) The label text for the checkbox.                                                                                                    | `string`                                       | `undefined`            |
| `size`                          | `size`                            | (optional) Sets this component item to a different styling configuration                                                                       | `EComponentSize.Large \| EComponentSize.Small` | `EComponentSize.Small` |
| `testId`                        | `data-test-id`                    | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. | `string`                                       | `undefined`            |


## Events

| Event           | Description                                                                                     | Type                 |
| --------------- | ----------------------------------------------------------------------------------------------- | -------------------- |
| `clickCheckbox` | Emitted when the checkbox checked state changes, with the native click or key event as `detail` | `CustomEvent<Event>` |


## Shadow Parts

| Part      | Description        |
| --------- | ------------------ |
| `"icon"`  | The icon element.  |
| `"label"` | The label element. |


## Dependencies

### Used by

 - [kv-select-option](../select-option)

### Depends on

- [kv-radio](../radio)
- [kv-icon](../icon)

### Graph
```mermaid
graph TD;
  kv-checkbox --> kv-radio
  kv-checkbox --> kv-icon
  kv-radio --> kv-icon
  kv-select-option --> kv-checkbox
  style kv-checkbox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


