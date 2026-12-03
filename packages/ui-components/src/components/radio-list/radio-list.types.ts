import { EventEmitter } from '@stencil/core';
import { IRadioListItem } from '../radio-list-item/radio-list-item.types';
import { ITestId } from '../../utils/types';

/** Properties of `kv-radio-list`. */
export interface IRadioList extends ITestId {
	/** (optional) Form field label */
	label?: string;
	/** Names the radio group without rendering text. Takes precedence over the visible label. */
	accessibleLabel?: string;
	/** When true, reports a validation error on the radio group. */
	invalid?: boolean;
	/** (required) The configuration for the buttons to render */
	options: Omit<IRadioListItem, 'skipTabStop'>[];
	/** (optional) The desired selected option */
	selectedOption?: string | number;
	/** (optional) The options to show up as disabled */
	disabledOptions?: Record<string | number, boolean>;
	/** (optional) Form field required */
	required?: boolean;
}

export interface IRadioListEvents {
	/** Emits when an option is selected */
	optionSelected: EventEmitter<string | number>;
}
