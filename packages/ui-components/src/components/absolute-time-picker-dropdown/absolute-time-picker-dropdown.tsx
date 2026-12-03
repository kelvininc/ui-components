import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { EAbsoluteTimePickerMode, IAbsoluteSelectedRangeDates } from '../absolute-time-picker/absolute-time-picker.types';
import { getDefaultTimezone, getDefaultTimezones, getTimezoneOffset } from '../../utils/date';
import { CALENDAR_INPUT_MAX_DATE, CALENDAR_INPUT_MIN_DATE, CALENDAR_MASK } from '../absolute-time-picker/absolute-time-picker.config';
import { buildCustomIntervalTimeRange, buildTooltipText, getCalendarLimitDateFormatted, getCalendarLimits, hasRangeChanged } from '../time-picker/time-picker.helper';
import { isEmpty, merge } from 'lodash-es';
import { ITextField } from '../text-field/text-field.types';
import { DEFAULT_TIME_RANGE_DROPDOWN_POSITION_OPTIONS, DEFAULT_TIME_RANGE_PICKER_INPUT_CONFIG } from '../time-picker/time-picker.config';
import { ComputePositionConfig } from '@floating-ui/dom';
import dayjs from 'dayjs';
import { EActionButtonType } from '../action-button/action-button.types';
import { EComponentSize, ETooltipPosition, ITimePickerTimezone, ITimezoneOffset, SelectedTimestamp } from '../../types';
import { IAbsoluteTimePickerDropdown, IAbsoluteTimePickerDropdownEvents } from './absolute-time-picker-dropdown.types';
import { getSelectedTimestampDates, getFormattedSelectedDates, isAbsoluteTimePickerFilled, getAbsoluteTimePickerError } from './absolute-time-picker-dropdown.utils';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Dropdown that opens an absolute time picker to choose a date or a date range, committed with an Apply action. */
@Component({
	tag: 'kv-absolute-time-picker-dropdown',
	styleUrl: 'absolute-time-picker-dropdown.scss',
	shadow: false
})
export class KvAbsoluteTimePickerDropdown implements IAbsoluteTimePickerDropdown, IAbsoluteTimePickerDropdownEvents {
	/** @inheritdoc */
	@Prop({ reflect: false }) inputConfig?: Partial<ITextField> = {};
	/** @inheritdoc */
	@Prop({ reflect: false }) dropdownPositionOptions?: Partial<ComputePositionConfig> = DEFAULT_TIME_RANGE_DROPDOWN_POSITION_OPTIONS;
	/** @inheritdoc */
	@Prop({ reflect: false }) selectedDates?: SelectedTimestamp = [];
	/** @inheritdoc */
	@Prop({ reflect: false }) timezone?: ITimePickerTimezone;
	/** @inheritdoc */
	@Prop({ reflect: false }) timezones?: ITimezoneOffset[] = getDefaultTimezones();
	/** @inheritdoc */
	@Prop({ reflect: false }) disabledDates?: string[] = [];
	/** @inheritdoc */
	@Prop({ reflect: false }) initialDate?: string;
	/** @inheritdoc */
	@Prop({ reflect: false }) calendarInputMinDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) calendarInputMaxDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) mode?: EAbsoluteTimePickerMode = EAbsoluteTimePickerMode.Single;
	/** @inheritdoc */
	@Prop({ reflect: false }) tooltipPosition?: ETooltipPosition = ETooltipPosition.BottomStart;
	/** @inheritdoc */
	@Prop({ reflect: false }) headerTitle?: string = '';
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: false, mutable: true }) dropdownOpen: boolean = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	// Defines the calendar initial date if needed
	@State() calendarInitialDate: string = this.initialDate;
	// Current selected option
	@State() selectedDateState: SelectedTimestamp = [];
	// Set while a date typed in the calendar inputs is incomplete or invalid
	@State() hasInvalidDateInput: boolean = false;
	// Changed to remount the calendar, which discards what was typed in its inputs
	@State() absoluteTimePickerKey: number = 0;

	/** @inheritdoc */
	@Event() selectedDatesChange: EventEmitter<[number] | [number, number]>;
	/** @inheritdoc */
	@Event() cancelClicked: EventEmitter<CustomEvent<MouseEvent>>;
	/** @inheritdoc */
	@Event() dropdownStateChange: EventEmitter<boolean>;

	componentWillLoad() {
		if (this.selectedDates?.length > 0 && this.selectedDateState?.length === 0) {
			this.selectedDateState = this.selectedDates;
			this.handleSelecteDatesChange(this.selectedDates);
		}
	}

	@Watch('selectedDates')
	handleSelecteDatesChange(newDates: SelectedTimestamp, previousDates: SelectedTimestamp = []): void {
		// A new reference to the applied dates must not overwrite an uncommitted selection.
		if (!hasRangeChanged(previousDates, newDates)) return;

		this.selectedDateState = newDates;
		if (isEmpty(this.initialDate) && newDates?.length > 0) {
			const [fromDate] = newDates;
			this.calendarInitialDate = dayjs(fromDate).format(CALENDAR_MASK);
		}
	}

	private getSelectedTimezone = (): ITimePickerTimezone => {
		if (!isEmpty(this.timezone)) return this.timezone;

		const defaultTimezone = getDefaultTimezone();
		return {
			name: defaultTimezone,
			offset: getTimezoneOffset(defaultTimezone)
		};
	};

	private handleAbsoluteDatesChange = ({ detail }: CustomEvent<IAbsoluteSelectedRangeDates>) => {
		const range = detail.range;
		const { name: timezoneName } = this.getSelectedTimezone();
		this.selectedDateState = getSelectedTimestampDates(range, this.mode, timezoneName);
	};

	private getAbsoluteRange = (): string[] => {
		const { name: timezoneName } = this.getSelectedTimezone();
		return getFormattedSelectedDates(this.selectedDateState, this.mode, timezoneName);
	};

	private onInputValidityChange = ({ detail: isValid }: CustomEvent<boolean>) => {
		this.hasInvalidDateInput = !isValid;
	};

	private onDropdownChange = ({ detail: isDropdownOpen }: CustomEvent<boolean>) => {
		this.dropdownOpen = isDropdownOpen;
		this.dropdownStateChange.emit(isDropdownOpen);
	};

	private getTextFieldTooltip = (): string | undefined => {
		if (this.selectedDates?.length > 0) {
			return buildTooltipText(this.selectedDates, this.getSelectedTimezone(), this.timezones);
		}
	};

	private getDropdownInputValue = (): string | undefined => {
		return buildCustomIntervalTimeRange(this.selectedDates, this.getSelectedTimezone().name);
	};

	private getInputConfig = (): Partial<ITextField> => {
		const inputValue = this.getDropdownInputValue();

		return merge({}, DEFAULT_TIME_RANGE_PICKER_INPUT_CONFIG, this.inputConfig, {
			value: inputValue,
			tooltipConfig: { text: this.getTextFieldTooltip(), position: this.tooltipPosition }
		});
	};

	private onClickApply = () => {
		this.selectedDatesChange.emit(this.selectedDateState as [number] | [number, number]);
		this.dropdownStateChange.emit(false);
		this.dropdownOpen = false;
	};

	private onClickCancel = (event: CustomEvent<MouseEvent>) => {
		this.undoLastChanges();
		this.cancelClicked.emit(event);
		this.dropdownOpen = false;
	};

	/**
	 * Discards a date typed in the calendar inputs that is incomplete or invalid. The inputs are only rewritten
	 * when the selected dates change, so going back to the same dates would leave it on screen: the calendar
	 * is remounted instead.
	 */
	private discardInvalidDateInput = () => {
		if (this.hasInvalidDateInput) {
			this.hasInvalidDateInput = false;
			this.absoluteTimePickerKey++;
		}
	};

	private undoLastChanges = () => {
		this.discardInvalidDateInput();

		if (!isEmpty(this.selectedDates)) {
			this.selectedDateState = this.selectedDates;
		} else {
			this.selectedDateState = [];
		}
	};

	/** Renders the dropdown with the absolute time picker and a footer with Cancel and Apply actions; Apply is disabled while the selection is incomplete, invalid or unchanged. */
	render() {
		const dropdownPositionConfig = this.dropdownPositionOptions;
		const inputConfig = this.getInputConfig();
		const { name: timezoneName } = this.getSelectedTimezone();
		const error = getAbsoluteTimePickerError(this.selectedDateState, this.mode, getCalendarLimits(this.calendarInputMinDate, this.calendarInputMaxDate, timezoneName));

		const isFilled = isAbsoluteTimePickerFilled(this.selectedDateState, this.mode);
		const isDirty = hasRangeChanged(this.selectedDateState, this.selectedDates);
		const hasError = error !== undefined;

		const isApplyDisabled = !isFilled || hasError || !isDirty || this.hasInvalidDateInput;

		return (
			<Host>
				<kv-dropdown
					isOpen={this.dropdownOpen}
					onOpenStateChange={this.onDropdownChange}
					inputConfig={inputConfig}
					options={dropdownPositionConfig}
					disabled={this.disabled}
					testId={this.testId}
				>
					<div class="absolute-time-content">
						<kv-absolute-time-picker
							key={this.absoluteTimePickerKey}
							mode={this.mode}
							headerTitle={this.headerTitle}
							selectedDates={this.getAbsoluteRange()}
							disabledDates={this.disabledDates}
							initialDate={this.calendarInitialDate}
							onSelectedDatesChange={this.handleAbsoluteDatesChange}
							onInputValidityChange={this.onInputValidityChange}
							calendarInputMinDate={getCalendarLimitDateFormatted(this.calendarInputMinDate, timezoneName, CALENDAR_INPUT_MIN_DATE)}
							calendarInputMaxDate={getCalendarLimitDateFormatted(this.calendarInputMaxDate, timezoneName, CALENDAR_INPUT_MAX_DATE)}
							// An emptied or partly typed input is not the date the error is about
							error={this.hasInvalidDateInput ? undefined : error}
							{...getTestIdAttributes(this.testId, 'absolute')}
						/>
						<div class="footer">
							<div class="actions">
								<kv-action-button-text
									type={EActionButtonType.Tertiary}
									size={EComponentSize.Small}
									text="Cancel"
									onClickButton={this.onClickCancel}
									{...getTestIdAttributes(this.testId, 'cancel')}
								/>
								<kv-action-button-text
									type={EActionButtonType.Primary}
									size={EComponentSize.Small}
									text="Apply"
									disabled={isApplyDisabled}
									onClickButton={this.onClickApply}
									{...getTestIdAttributes(this.testId, 'apply')}
								/>
							</div>
						</div>
					</div>
				</kv-dropdown>
			</Host>
		);
	}
}
