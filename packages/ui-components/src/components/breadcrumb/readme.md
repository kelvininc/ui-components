# *<kv-breadcrumb>*



<!-- Auto Generated Below -->


## Usage

### React

```tsx
import React from 'react';
import { KvBreadcrumb } from '@kelvininc/react-ui-components/client';

export const KvBreadcrumbExample: React.FC = (props) => (
  <>
    {/*-- With items --*/}
    <KvBreadcrumb items={props.items}></KvLink>
  </>
);
```



## Properties

| Property | Attribute      | Description                                                                                                                                                                                       | Type                | Default     |
| -------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------- |
| `items`  | `items`        | (required) List of breadcrumbs                                                                                                                                                                    | `IBreadcrumbItem[]` | `[]`        |
| `testId` | `data-test-id` | (optional) Test id of the component. Set it with the `data-test-id` attribute on the host. Each breadcrumb item gets a derived test id (`<testId>-item-<index>`). See `TEST_IDS.md` for the list. | `string`            | `undefined` |


## Events

| Event                 | Description                                    | Type                           |
| --------------------- | ---------------------------------------------- | ------------------------------ |
| `breadcrumbItemClick` | Emitted when the user clicks on the breadcrumb | `CustomEvent<IBreadcrumbItem>` |


## Shadow Parts

| Part     | Description          |
| -------- | -------------------- |
| `"item"` | The breadcrumb item. |


## Dependencies

### Depends on

- [kv-breadcrumb-list](../breadcrumb-list)
- [kv-breadcrumb-item](../breadcrumb-item)

### Graph
```mermaid
graph TD;
  kv-breadcrumb --> kv-breadcrumb-list
  kv-breadcrumb --> kv-breadcrumb-item
  kv-breadcrumb-item --> kv-link
  kv-link --> kv-icon
  style kv-breadcrumb fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


