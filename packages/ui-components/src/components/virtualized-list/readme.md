# _<kv-virtualized-list>_

<!-- Auto Generated Below -->


## Overview

Virtualized list of fixed-height items: only the items in the viewport, plus `overscanCount` on each side, are rendered.

## Properties

| Property        | Attribute        | Description                                                                                                                                    | Type                                                                                                                | Default     |
| --------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------- |
| `getItemKey`    | `get-item-key`   | (required) Defines the given item key                                                                                                          | `(index: number) => string`                                                                                         | `undefined` |
| `itemCount`     | `item-count`     | (required) Defines the total number of items rendered in the list                                                                              | `number`                                                                                                            | `undefined` |
| `itemHeight`    | `item-height`    | (required) Defines the estimated height in pixels of an item                                                                                   | `number`                                                                                                            | `undefined` |
| `overscanCount` | `overscan-count` | (optional) The number of items outside the viewport that are rendered. Default: `5`                                                            | `number`                                                                                                            | `5`         |
| `renderItem`    | `render-item`    | (required) Defines the item render function                                                                                                    | `(index: number) => ChildType \| Promise<ChildType> \| ChildType[] \| Promise<ChildType[]> \| Promise<ChildType>[]` | `undefined` |
| `testId`        | `data-test-id`   | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. | `string`                                                                                                            | `undefined` |


## Methods

### `scrollToIndex(index: number) => Promise<void>`

Scroll an item into view without moving focus. The index is clamped to the list bounds.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<void>`




## CSS Custom Properties

| Name                            | Description                      |
| ------------------------------- | -------------------------------- |
| `--virtualized-list-max-height` | Virtualized list maximum height. |
| `--virtualized-list-min-height` | Virtualized list minimum height. |
| `--virtualized-list-padding`    | Virtualized list padding.        |


## Dependencies

### Used by

 - [kv-select-multi-options](../select-multi-options)

### Graph
```mermaid
graph TD;
  kv-select-multi-options --> kv-virtualized-list
  style kv-virtualized-list fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


