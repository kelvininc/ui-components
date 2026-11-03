# _<kv-wizard-header>_



<!-- Auto Generated Below -->


## Overview

The header of a wizard step: the step label, its description, an optional tip and additional actions.

## Usage

### React

```jsx
import React from 'react';

import { KvWizardHeader } from '@kelvininc/react-ui-components/client';

export const WizardHeaderExamples = () => (
	<>
		{/*-- Required properties only --*/}
		<KvWizardHeader label="Label 1" description="Example label" />

		{/*-- Custom separator --*/}
		<KvWizardHeader label="Label 1" description="Example label" separator="/" />
	</>
);
```



## Properties

| Property                   | Attribute      | Description                                                                                                                                    | Type     | Default     |
| -------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| `description` _(required)_ | `description`  | (required) A description of the state (e.g the description of a step)                                                                          | `string` | `undefined` |
| `label` _(required)_       | `label`        | (required) A title to describe a state (e.g step)                                                                                              | `string` | `undefined` |
| `testId`                   | `data-test-id` | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. | `string` | `undefined` |
| `tip`                      | `tip`          | (optional) An extra information for the step                                                                                                   | `string` | `undefined` |


## CSS Custom Properties

| Name                  | Description                            |
| --------------------- | -------------------------------------- |
| `--container-padding` | The container to use for the container |
| `--separator-color`   | The color to use for the separator     |
| `--text-color`        | The color to use for all text          |


## Dependencies

### Used by

 - [kv-wizard](../wizard)

### Depends on

- [kv-toggle-tip](../toggle-tip)
- [kv-icon](../icon)

### Graph
```mermaid
graph TD;
  kv-wizard-header --> kv-toggle-tip
  kv-wizard-header --> kv-icon
  kv-toggle-tip --> kv-portal
  kv-toggle-tip --> kv-tooltip-text
  kv-wizard --> kv-wizard-header
  style kv-wizard-header fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


