# kv-time-range-picker



<!-- Auto Generated Below -->


## Overview

Dropdown for choosing a time range from relative options or a custom absolute interval, with optional timezone selection.

## Usage

### React

```tsx
import React from 'react';

import { KvTimePicker } from '@kelvininc/react-ui-components/client';

export const KvTimePickerExample: React.FC = () => (
	<>
		{/*-- Default --*/}
		<KvTimePicker />
	</>
);
```



## Properties

| Property                    | Attribute                      | Description                                                                                                                                                                                                            | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Default                                        |
| --------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `actionElement`             | `action-element`               | (optional) The element the panel is positioned against, and which the click-outside check treats as "inside". Defaults to the picker's own action wrapper, which is what a projected `dropdown-action` trigger sits in | `HTMLElement`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `null`                                         |
| `calendarInputMaxDate`      | `calendar-input-max-date`      | (optional) Latest date, in timestamp, that can be picked or typed in the calendar; Apply is disabled for a custom selection after it. Defaults to 31-12-3000 23:59:59 in the selected timezone                         | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `undefined`                                    |
| `calendarInputMinDate`      | `calendar-input-min-date`      | (optional) Earliest date, in timestamp, that can be picked or typed in the calendar; Apply is disabled for a custom selection before it. Defaults to 01-01-2018 00:00:00 in the selected timezone                      | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `undefined`                                    |
| `calendarMode`              | `calendar-mode`                | (optional) Defines if the custom interval calendar selects a single date or a range. In single mode, the custom option and the calendar title read "Custom date" instead of "Custom interval"                          | `EAbsoluteTimePickerMode.Range \| EAbsoluteTimePickerMode.Single`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `EAbsoluteTimePickerMode.Range`                |
| `disableTimezoneSelection`  | `disable-timezone-selection`   | (optional) Lets the timezone visible but doesn't let the user change it                                                                                                                                                | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `false`                                        |
| `disabled`                  | `disabled`                     | (optional) Defines if the dropdown is disabled                                                                                                                                                                         | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `false`                                        |
| `displayCalendarToggle`     | `display-calendar-toggle`      | (optional) Determines if the "Show calendar" toggle is visible in the footer. Hiding it does not prevent `showCalendar` from being set programmatically                                                                | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `true`                                         |
| `displayCustomizeInterval`  | `display-customize-interval`   | (optional) Determines if the customize interval option is visible                                                                                                                                                      | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `true`                                         |
| `displayTimezoneDropdown`   | `display-timezone-dropdown`    | (optional) Determines if the timezone dropdown is visible                                                                                                                                                              | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `true`                                         |
| `dropdownPositionOptions`   | `dropdown-position-options`    | (optional) Dropdown possible positions                                                                                                                                                                                 | `{ strategy?: Strategy; placement?: Placement; middleware?: (false \| { name: string; options?: any; fn: (state: { x: number; y: number; initialPlacement: Placement; strategy: Strategy; platform: { detectOverflow: (state: MiddlewareState, options?: DetectOverflowOptions \| Derivable<DetectOverflowOptions>) => Promise<SideObject>; } & Platform; placement: Placement; middlewareData: MiddlewareData; rects: ElementRects; elements: Elements; }) => Promisable<MiddlewareReturn>; })[]; platform?: Platform; }`                                                                                                                                                                                                                                                                                                                                              | `DEFAULT_TIME_RANGE_DROPDOWN_POSITION_OPTIONS` |
| `inputConfig`               | `input-config`                 | (optional) Configuration of the dropdown input                                                                                                                                                                         | `{ type?: EInputFieldType; label?: string; accessibleLabel?: string; accessibleDescriptionElements?: readonly Element[]; icon?: EIconName; actionIcon?: EIconName; inputName?: string; examples?: string[]; placeholder?: string; maxLength?: number; minLength?: number; max?: string \| number; min?: string \| number; step?: string \| number; size?: EComponentSize; inputDisabled?: boolean; inputRequired?: boolean; loading?: boolean; state?: EValidationState; helpText?: string \| string[]; value?: string \| number; valuePrefix?: string; prefixWhenEmpty?: boolean; scrollOnHover?: boolean; caretAtEndOnFocus?: boolean; badge?: string; inputReadonly?: boolean; forcedFocus?: boolean; tooltipConfig?: Partial<ITooltip>; fitContent?: boolean; customStyle?: { [key: string]: string; }; isDirty?: boolean; hideBadge?: boolean; testId?: string; }` | `{}`                                           |
| `isOpen`                    | `is-open`                      | (optional) Defines if the dropdown panel is open. Two-way: the component assigns it as the user opens and closes the panel, and emits `dropdownStateChange` alongside                                                  | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `false`                                        |
| `relativeTimePickerOptions` | `relative-time-picker-options` | (optional) Relative time picker options                                                                                                                                                                                | `IRelativeTimePickerOption[][]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS`         |
| `selectedTimeOption`        | `selected-time-option`         | (optional) Selected time key                                                                                                                                                                                           | `ITimePickerTime \| ITimePickerTimeState`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined`                                    |
| `showCalendar`              | `show-calendar`                | (optional) Determines if the show calendar toggle is enabled                                                                                                                                                           | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `false`                                        |
| `testId`                    | `data-test-id`                 | (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`.                                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `undefined`                                    |
| `timezones`                 | `timezones`                    | (optional) Timezones                                                                                                                                                                                                   | `ITimezoneOffset[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `getDefaultTimezones()`                        |
| `tooltipPosition`           | `tooltip-position`             | (optional) Positioning of the tooltip                                                                                                                                                                                  | `ETooltipPosition.Bottom \| ETooltipPosition.BottomEnd \| ETooltipPosition.BottomStart \| ETooltipPosition.Left \| ETooltipPosition.LeftEnd \| ETooltipPosition.LeftStart \| ETooltipPosition.Right \| ETooltipPosition.RightEnd \| ETooltipPosition.RightStart \| ETooltipPosition.Top \| ETooltipPosition.TopEnd \| ETooltipPosition.TopStart`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `ETooltipPosition.TopStart`                    |
| `zIndex`                    | `z-index`                      | (optional) The time picker's z-index (default: 9003)                                                                                                                                                                   | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `TIME_PICKER_PORTAL_Z_INDEX`                   |


## Events

| Event                     | Description                                     | Type                                   |
| ------------------------- | ----------------------------------------------- | -------------------------------------- |
| `cancelClicked`           | Emitted when cancel button is clicked           | `CustomEvent<CustomEvent<MouseEvent>>` |
| `dropdownStateChange`     | Emitted when dropdown state changes             | `CustomEvent<boolean>`                 |
| `showCalendarStateChange` | Emitted when show calendar button state changes | `CustomEvent<boolean>`                 |
| `timeRangeChange`         | Emitted when time range changes                 | `CustomEvent<ITimePickerTime>`         |


## Dependencies

### Depends on

- [kv-dropdown](../dropdown)
- [kv-relative-time-picker](../relative-time-picker)
- [kv-absolute-time-picker](../absolute-time-picker)
- [kv-switch-button](../switch-button)
- [kv-action-button-text](../action-button-text)
- [kv-tooltip](../tooltip)

### Graph
```mermaid
graph TD;
  kv-time-picker --> kv-dropdown
  kv-time-picker --> kv-relative-time-picker
  kv-time-picker --> kv-absolute-time-picker
  kv-time-picker --> kv-switch-button
  kv-time-picker --> kv-action-button-text
  kv-time-picker --> kv-tooltip
  kv-dropdown --> kv-dropdown-base
  kv-dropdown --> kv-text-field
  kv-dropdown-base --> kv-portal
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
  kv-relative-time-picker --> kv-time-picker-select-option
  kv-relative-time-picker --> kv-select-option
  kv-relative-time-picker --> kv-input-wrapper
  kv-relative-time-picker --> kv-single-select-dropdown
  kv-select-option --> kv-checkbox
  kv-select-option --> kv-tooltip
  kv-select-option --> kv-icon
  kv-select-option --> kv-dirty-dot
  kv-select-option --> kv-action-button-icon
  kv-checkbox --> kv-radio
  kv-checkbox --> kv-icon
  kv-radio --> kv-icon
  kv-action-button-icon --> kv-action-button
  kv-action-button-icon --> kv-icon
  kv-input-wrapper --> kv-icon
  kv-single-select-dropdown --> kv-dropdown
  kv-single-select-dropdown --> kv-select-multi-options
  kv-select-multi-options --> kv-select-create-option
  kv-select-multi-options --> kv-virtualized-list
  kv-select-multi-options --> kv-select-option
  kv-select-multi-options --> kv-select
  kv-select-multi-options --> kv-tooltip
  kv-select-multi-options --> kv-illustration-message
  kv-select-multi-options --> kv-select-shortcuts-label
  kv-select-create-option --> kv-text-field
  kv-select-create-option --> kv-action-button-icon
  kv-select --> kv-search
  kv-select --> kv-action-button-text
  kv-search --> kv-text-field
  kv-action-button-text --> kv-action-button
  kv-action-button-text --> kv-icon
  kv-illustration-message --> kv-illustration
  kv-select-shortcuts-label --> kv-icon
  kv-absolute-time-picker --> kv-action-button-text
  kv-absolute-time-picker --> kv-date-time-input
  kv-absolute-time-picker --> kv-calendar
  kv-date-time-input --> kv-form-label
  kv-date-time-input --> kv-icon
  kv-date-time-input --> kv-form-help-text
  kv-calendar --> kv-icon
  kv-calendar --> kv-calendar-day
  kv-switch-button --> kv-icon
  style kv-time-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


