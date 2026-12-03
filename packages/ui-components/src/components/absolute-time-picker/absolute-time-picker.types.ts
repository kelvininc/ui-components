import { EventEmitter } from '@stencil/core';
import { EAbsoluteTimeError, EValidationState, SelectedRange } from '../../types';
import { ITestId } from '../../utils/types';

export enum EAbsoluteTimePickerMode {
	Single = 'single',
	Range = 'range'
}

/** Properties of `kv-absolute-time-picker`. */
export interface IAbsoluteTimePicker extends ITestId {
	/** (optional) Defines if the calendar is in single date or range mode */
	mode?: EAbsoluteTimePickerMode;
	/** (optional) Title displayed on top of the component, "Custom interval" by default or "Custom date" in single mode. An empty title hides it */
	headerTitle?: string;
	/** (optional) Enables the back button displayed on top */
	displayBackButton?: boolean;
	/** (optional) Selected dates */
	selectedDates?: string[];
	/** (optional) Initial Date */
	initialDate?: string;
	/** (optional) Disabled dates */
	disabledDates?: string[];
	/** (optional) use to determine if the chart inputs have custom strings */
	relativeTimeConfig?: IRelativeTimeInput;
	/** (optional) calendar minimum date to be navigated format: DD-MM-YYYY HH:mm:ss */
	calendarInputMinDate?: string;
	/** (optional) calendar maximum date to be navigated format: DD-MM-YYYY HH:mm:ss */
	calendarInputMaxDate?: string;
	/** (optional) It is used to determine if the time picker as date time input error */
	error?: EAbsoluteTimeError;
}

export interface IAbsoluteTimePickerEvents {
	/** Selected dates change */
	selectedDatesChange: EventEmitter<IAbsoluteSelectedRangeDates>;
	/** Emitted when the back button is clicked */
	backButtonClicked: EventEmitter<MouseEvent>;
	/** Emitted when the input is clicked and it were displaying custom text */
	relativeTimeConfigReset: EventEmitter<MouseEvent>;
	/** Emitted when there is a change in the relative config */
	relativeTimeConfigChange: EventEmitter<IAbsoluteSelectedRangeDates>;
	/**
	 * Emitted when the typed dates become, or stop being, incomplete or invalid. While `false`, the inputs
	 * show something `selectedDatesChange` could not emit, so the last emitted dates are out of date
	 */
	inputValidityChange: EventEmitter<boolean>;
}

export interface IAbsoluteSelectedRangeDates {
	range: SelectedRange;
}

export interface IRelativeTimeInput {
	mode: ERelativeTimeInputMode;
	from: string;
	to: string;
}

export enum ERelativeTimeInputMode {
	Text = 'text',
	Date = 'date'
}

export interface ITypedDates {
	from: string;
	to: string;
	single: string;
}

export enum EInputSource {
	From = 'from',
	To = 'to',
	Single = 'single'
}

export interface DateInputState {
	state: EValidationState;
	helpText: string;
}
