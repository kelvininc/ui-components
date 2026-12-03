import { EventEmitter } from '@stencil/core';
import { EComponentSize, ERadioControlType, IToggleButton } from '../../types';
import { ITestId } from '../../utils/types';

/** Properties of `kv-toggle-button-group`. */
export interface IToggleButtonGroup<T extends string | number | symbol = string | number | symbol> extends ITestId {
	/** (optional) List of toggle buttons */
	buttons: IToggleButton<T>[];
	/** (optional) If `true` all toggle buttons will have a radio button */
	withRadio?: boolean;
	/** (optional) Sets styling to be disabled and disables click events for all buttons */
	disabled?: boolean;
	/** (optional) A record with the button's label/value and with if the selected value */
	selectedButtons?: Record<T, boolean>;
	/** (optional) A record with the button's label/value and the if the respective button is disabled */
	disabledButtons?: Record<T, boolean>;
	/** (optional) A record with the button's label/value and the if the respective button is a radio button */
	radioButtons?: Record<T, boolean>;
	/** (optional) What the buttons' radios are to assistive tech. Use `checkbox` when pressing a checked button unchecks it, or several buttons can be checked at once. With `radio`, the group is a radio group. A button's own `radioControlType` takes precedence. Default: `radio` */
	radioControlType?: ERadioControlType;
	/** (optional) Sets the size for all toggle buttons */
	size?: EComponentSize;
}

export interface IToggleButtonGroupEvents {
	/** When the toggle button selection changes, emit the requested tab's key */
	checkedChange: EventEmitter<string | number>;
}
