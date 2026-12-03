import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { EAbsoluteTimePickerMode, EIconName, EInputSource, ITimePickerTimezone } from '../../types';
import { EDateTimeInputTypeStyle } from '../date-time-input/date-time-input.types';
import {
	CALENDAR_DATE_FORMAT,
	DATE_FORMAT,
	DATE_TIME_INPUT_DATE_FORMAT,
	DEFAULT_LEFT_INPUT_CONFIG,
	DEFAULT_NUMBER_OF_CALENDARS,
	DEFAULT_RIGHT_INPUT_CONFIG,
	EMPTY_INPUT_PLACEHOLDER,
	INPUT_MASK_PLACEHOLDER,
	MIN_NUMBER_OF_CALENDARS
} from './absolute-time-picker-dropdown-input.config';
import dayjs from 'dayjs';
import { fromISO, getDefaultTimezoneSettings } from '../../utils/date';
import { getCalendarInitialDate } from '../absolute-time-picker/absolute-time-picker.helper';
import { getArrayOfIndexes } from '../../utils/arrays.helper';
import { IChangeMonthEvent, IClickDateEvent } from '../calendar/calendar.types';
import {
	IAbsoluteTimeDateTimeInputConfig,
	IAbsoluteTimePickerDropdownInput,
	IAbsoluteTimePickerDropdownInputEvents,
	SelectedTime,
	SelectedTimeState,
	TimeRange
} from './absolute-time-picker-dropdown-input.types';
import { isEmpty, isNumber, merge } from 'lodash-es';
import { getRangeCalendarDates, getRangeInputValues, getSingleCalendarDate, getSingleInputDate } from './absolute-time-picker-dropdown-input.utils';
import { hasRangeChanged } from '../time-picker/time-picker.helper';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Date input field(s) for a single date or a from/to range that open a dropdown of calendars to pick the dates from. */
@Component({
	tag: 'kv-absolute-time-picker-dropdown-input',
	styleUrl: 'absolute-time-picker-dropdown-input.scss',
	shadow: false
})
export class KvAbsoluteTimePickerDropdownInput implements IAbsoluteTimePickerDropdownInput, IAbsoluteTimePickerDropdownInputEvents {
	/** @inheritdoc */
	@Prop({ reflect: false }) selectedTime?: SelectedTime | SelectedTimeState;
	/** @inheritdoc */
	@Prop({ reflect: false }) timezone?: ITimePickerTimezone = getDefaultTimezoneSettings();
	/** @inheritdoc */
	@Prop({ reflect: false }) mode?: EAbsoluteTimePickerMode = EAbsoluteTimePickerMode.Range;
	/** @inheritdoc */
	@Prop({ reflect: false, mutable: true }) isDropdownOpen?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: false }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: false }) initialDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) minimumFromInputDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) minimumToInputDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) minimumSingleInputDate?: number;
	/** @inheritdoc */
	@Prop({ reflect: false }) fromInputConfig?: IAbsoluteTimeDateTimeInputConfig;
	/** @inheritdoc */
	@Prop({ reflect: false }) toInputConfig?: IAbsoluteTimeDateTimeInputConfig;
	/** @inheritdoc */
	@Prop({ reflect: false }) numberOfCalendars?: number = DEFAULT_NUMBER_OF_CALENDARS;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() selectedTimeChange: EventEmitter<SelectedTime>;
	/** @inheritdoc */
	@Event() dropdownStateChange: EventEmitter<boolean>;

	@State() rangeInputValues: TimeRange;
	@State() singleTimeInputValue: string = '';

	@State() displayedMonth: dayjs.Dayjs = isNumber(this.initialDate) ? dayjs(this.initialDate) : dayjs();
	@State() focusedInput: EInputSource;
	/** Shared hovered date between calendars for range mode */
	@State() hoveredDate: string = '';

	componentWillLoad() {
		this.syncSelectedTimeState(this.selectedTime);
	}

	@Watch('selectedTime')
	handleSelectedTimeChange(newValue: SelectedTime | SelectedTimeState, previousValue: SelectedTime | SelectedTimeState = []): void {
		// A new reference to the applied dates must not overwrite an uncommitted selection.
		if (!hasRangeChanged(previousValue, newValue)) return;

		this.syncSelectedTimeState(newValue);
	}

	@Watch('timezone')
	handleTimezoneChange(newTimezone: ITimePickerTimezone, previousTimezone: ITimePickerTimezone): void {
		// Formatting uses the name; equivalent timezone objects must preserve drafts.
		if (newTimezone.name === previousTimezone?.name) return;

		this.syncSelectedTimeState(this.selectedTime);
	}

	@Watch('mode')
	handleModeChange(): void {
		this.syncSelectedTimeState(this.selectedTime);
	}

	syncSelectedTimeState(newValue: SelectedTime | SelectedTimeState) {
		if (this.mode === EAbsoluteTimePickerMode.Single) {
			this.singleTimeInputValue = getSingleInputDate(newValue, this.timezone.name);
		} else {
			this.rangeInputValues = getRangeInputValues(newValue, this.timezone.name);
		}
	}

	private handleInputFocus = (source: EInputSource) => {
		this.focusedInput = source;

		if (!this.isDropdownOpen) {
			this.isDropdownOpen = true;
			this.dropdownStateChange.emit(this.isDropdownOpen);
		}
	};

	private getValidSelectedRangeFromUserClick = (parsedDate: dayjs.Dayjs): TimeRange => {
		if (this.focusedInput === EInputSource.From) {
			if (isNumber(this.minimumFromInputDate) && parsedDate.isBefore(this.minimumFromInputDate)) {
				return { ...this.rangeInputValues, from: dayjs(this.minimumFromInputDate).format(DATE_FORMAT) };
			}

			if (!isEmpty(this.rangeInputValues?.to) && dayjs(this.rangeInputValues?.to, DATE_FORMAT).isBefore(parsedDate)) {
				return { from: parsedDate.format(DATE_FORMAT), to: parsedDate.format(DATE_FORMAT) };
			}

			return { ...this.rangeInputValues, from: parsedDate.format(DATE_FORMAT) };
		} else {
			if (isNumber(this.minimumToInputDate) && parsedDate.isBefore(this.minimumToInputDate)) {
				return { ...this.rangeInputValues, to: dayjs(this.minimumToInputDate).format(DATE_FORMAT) };
			}

			if (!isEmpty(this.rangeInputValues?.from) && dayjs(this.rangeInputValues?.from, DATE_FORMAT).isAfter(parsedDate)) {
				return { from: parsedDate.format(DATE_FORMAT), to: parsedDate.format(DATE_FORMAT) };
			}

			return { ...this.rangeInputValues, to: parsedDate.format(DATE_FORMAT) };
		}
	};

	private onClickDate = ({ detail }: CustomEvent<IClickDateEvent>): void => {
		let clickedDate = fromISO(detail.date);

		if (this.mode === EAbsoluteTimePickerMode.Single) {
			if (isNumber(this.minimumSingleInputDate) && dayjs(clickedDate).isBefore(this.minimumSingleInputDate)) {
				clickedDate = dayjs(this.minimumSingleInputDate);
			}

			this.singleTimeInputValue = clickedDate.format(DATE_FORMAT);
			return;
		}

		const validSelectedRange = this.getValidSelectedRangeFromUserClick(clickedDate);
		this.rangeInputValues = validSelectedRange;

		if (this.focusedInput === EInputSource.From && isEmpty(this.rangeInputValues?.to)) {
			this.focusedInput = EInputSource.To;
		}

		if (this.focusedInput === EInputSource.To && isEmpty(this.rangeInputValues?.from)) {
			this.focusedInput = EInputSource.From;
		}
	};

	private handleEmptyTextChange = () => {
		if (this.mode === EAbsoluteTimePickerMode.Single) {
			this.singleTimeInputValue = '';
		} else {
			if (this.focusedInput === EInputSource.From) {
				this.rangeInputValues = { ...this.rangeInputValues, from: '' };
			} else {
				this.rangeInputValues = { ...this.rangeInputValues, to: '' };
			}
		}
	};

	private hanleOnTextChange = (event: CustomEvent<string>) => {
		const parsedDateTime = dayjs(event.detail, DATE_FORMAT);

		if (isEmpty(event.detail)) {
			this.handleEmptyTextChange();
			return;
		}

		if (parsedDateTime.isValid()) {
			if (this.mode === EAbsoluteTimePickerMode.Single) {
				this.singleTimeInputValue = parsedDateTime.format(DATE_FORMAT);
				this.displayedMonth = parsedDateTime;
				return;
			}

			if (this.focusedInput === EInputSource.From) {
				this.rangeInputValues = { ...this.rangeInputValues, from: parsedDateTime.format(DATE_FORMAT) };
			} else {
				this.rangeInputValues = { ...this.rangeInputValues, to: parsedDateTime.format(DATE_FORMAT) };
			}
			this.displayedMonth = parsedDateTime;
		}
	};

	private handleClickBackMonth = () => {
		this.displayedMonth = this.displayedMonth.subtract(1, 'month');
	};

	private handleClickForwardMonth = () => {
		this.displayedMonth = this.displayedMonth.add(1, 'month');
	};

	/**
	 * Direction-aware month navigation for the single-calendar layout, where one calendar owns both
	 * arrows. `displayedMonth` equals that calendar's month, and each click moves ±1, so the emitted
	 * month unambiguously tells us the direction (handles the Dec↔Jan year wrap).
	 */
	private handleChangeMonth = (event: CustomEvent<IChangeMonthEvent>) => {
		const currentMonth = this.displayedMonth.month() + 1; // dayjs month is 0-indexed
		const forwardMonth = (currentMonth % 12) + 1;
		this.displayedMonth = event.detail.month === forwardMonth ? this.displayedMonth.add(1, 'month') : this.displayedMonth.subtract(1, 'month');
	};

	private handleHoveredDateChange = (event: CustomEvent<string>) => {
		if (this.mode === EAbsoluteTimePickerMode.Range) this.hoveredDate = event.detail;
	};

	private handleCloseDropdown = () => {
		this.isDropdownOpen = false;
		this.focusedInput = null;
		if (this.mode === EAbsoluteTimePickerMode.Single) {
			if (isEmpty(this.singleTimeInputValue)) {
				this.syncSelectedTimeState(this.selectedTime);
			} else {
				this.selectedTimeChange.emit([dayjs(this.singleTimeInputValue, DATE_FORMAT).tz(this.timezone.name, true).valueOf()]);
			}
		} else {
			if (isEmpty(this.rangeInputValues?.from) || isEmpty(this.rangeInputValues?.to)) {
				this.syncSelectedTimeState(this.selectedTime);
			} else {
				this.selectedTimeChange.emit([
					dayjs(this.rangeInputValues.from, DATE_FORMAT).tz(this.timezone.name, true).valueOf(),
					dayjs(this.rangeInputValues.to, DATE_FORMAT).tz(this.timezone.name, true).valueOf()
				]);
			}
		}
		this.dropdownStateChange.emit(this.isDropdownOpen);
	};

	private handleDropdownArrowClick = () => {
		const previousDropdownState = this.isDropdownOpen;

		// Dropdown was open, we need to handle the time state update and close the dropdown
		if (previousDropdownState) {
			this.handleCloseDropdown();
		} else {
			this.isDropdownOpen = true;
			this.focusedInput = this.mode === EAbsoluteTimePickerMode.Single ? EInputSource.Single : EInputSource.To;
			this.dropdownStateChange.emit(this.isDropdownOpen);
		}
	};

	private isHoveringStylingActive = () => {
		return (!isEmpty(this.rangeInputValues?.from) && this.focusedInput === EInputSource.To) || (!isEmpty(this.rangeInputValues?.to) && this.focusedInput === EInputSource.From);
	};

	private getMinimumCalendarDate = () => {
		return this.mode === EAbsoluteTimePickerMode.Single
			? isNumber(this.minimumSingleInputDate) && dayjs(this.minimumSingleInputDate).format(CALENDAR_DATE_FORMAT)
			: isNumber(this.minimumFromInputDate) && dayjs(this.minimumFromInputDate).format(CALENDAR_DATE_FORMAT);
	};

	private getSelectedCalendarDates = () => {
		const inputDate = this.mode === EAbsoluteTimePickerMode.Single ? getSingleCalendarDate(this.singleTimeInputValue) : getRangeCalendarDates(this.rangeInputValues);

		if (inputDate) return inputDate;

		if (this.selectedTime) {
			return this.mode === EAbsoluteTimePickerMode.Single
				? getSingleCalendarDate(getSingleInputDate(this.selectedTime, this.timezone.name))
				: getRangeCalendarDates(getRangeInputValues(this.selectedTime, this.timezone.name));
		}

		return [];
	};

	/** Renders the date input(s) as the dropdown action and the configured number of calendars in the dropdown list. */
	render() {
		const selectedDates = this.getSelectedCalendarDates();
		const useFromInputInputMask = this.focusedInput === EInputSource.From;
		const useToInputInputMask = this.focusedInput === EInputSource.To;
		const useSingleInputInputMask = this.focusedInput === EInputSource.Single;
		const isHoveringStyleEnabled = this.isHoveringStylingActive();
		const minimumCalendarDate = this.getMinimumCalendarDate();

		// Config first so consumer overrides apply, but component-controlled props are set after the
		// spread below so they always win.
		const fromConfig = merge({}, DEFAULT_LEFT_INPUT_CONFIG, this.fromInputConfig);
		const toConfig = merge({}, DEFAULT_RIGHT_INPUT_CONFIG, this.toInputConfig);

		// Coerce to an integer and fall back to the default for non-finite values (NaN/Infinity) so a
		// bad prop value can never reach `Array(size)` and throw a RangeError. Floors to MIN as well.
		const requestedCalendars = Math.floor(this.numberOfCalendars ?? DEFAULT_NUMBER_OF_CALENDARS);
		const calendarCount = Math.max(Number.isFinite(requestedCalendars) ? requestedCalendars : DEFAULT_NUMBER_OF_CALENDARS, MIN_NUMBER_OF_CALENDARS);

		return (
			<Host>
				{/* Closed on a click outside only, which commits the typed dates: it doesn't follow openStateChange */}
				<kv-dropdown-base isOpen={this.isDropdownOpen} escapeClose={false} onClickOutside={this.handleCloseDropdown} testId={this.testId}>
					<slot name="dropdown-action" slot="action">
						{this.mode === EAbsoluteTimePickerMode.Range ? (
							<div class="time-range-input-container">
								<kv-date-time-input
									{...fromConfig}
									{...getTestIdAttributes(this.testId, 'from')}
									disabled={this.disabled}
									inputStyleType={EDateTimeInputTypeStyle.MergedLeft}
									value={this.rangeInputValues?.from}
									dateFormat={DATE_TIME_INPUT_DATE_FORMAT}
									placeholder={useFromInputInputMask ? INPUT_MASK_PLACEHOLDER : (fromConfig.placeholder ?? EMPTY_INPUT_PLACEHOLDER)}
									useInputMask={useFromInputInputMask}
									onInputFocus={() => this.handleInputFocus(EInputSource.From)}
									forcedFocus={this.focusedInput === EInputSource.From && this.isDropdownOpen}
									onTextChange={this.hanleOnTextChange}
								/>
								<kv-date-time-input
									{...toConfig}
									{...getTestIdAttributes(this.testId, 'to')}
									disabled={this.disabled}
									inputStyleType={EDateTimeInputTypeStyle.MergedRight}
									value={this.rangeInputValues?.to}
									dateFormat={DATE_TIME_INPUT_DATE_FORMAT}
									placeholder={useToInputInputMask ? INPUT_MASK_PLACEHOLDER : (toConfig.placeholder ?? EMPTY_INPUT_PLACEHOLDER)}
									useInputMask={useToInputInputMask}
									onInputFocus={() => this.handleInputFocus(EInputSource.To)}
									forcedFocus={this.focusedInput === EInputSource.To && this.isDropdownOpen}
									rightIcon={this.isDropdownOpen ? EIconName.ArrowDropUp : EIconName.ArrowDropDown}
									onTextChange={this.hanleOnTextChange}
									onRightIconClick={this.handleDropdownArrowClick}
								/>
							</div>
						) : (
							<div class="single-input-container">
								<kv-date-time-input
									{...fromConfig}
									{...getTestIdAttributes(this.testId, 'date')}
									disabled={this.disabled}
									value={this.singleTimeInputValue}
									dateFormat={DATE_TIME_INPUT_DATE_FORMAT}
									placeholder={useSingleInputInputMask ? INPUT_MASK_PLACEHOLDER : (fromConfig.placeholder ?? EMPTY_INPUT_PLACEHOLDER)}
									useInputMask={useSingleInputInputMask}
									forcedFocus={this.focusedInput === EInputSource.Single && this.isDropdownOpen}
									onInputFocus={() => this.handleInputFocus(EInputSource.Single)}
									inputStyleType={EDateTimeInputTypeStyle.Separated}
									rightIcon={this.isDropdownOpen ? EIconName.ArrowDropUp : EIconName.ArrowDropDown}
									onTextChange={this.hanleOnTextChange}
									onRightIconClick={this.handleDropdownArrowClick}
								/>
							</div>
						)}
					</slot>
					<div slot="list">
						<div class="calendar-container">
							{getArrayOfIndexes(calendarCount).map(index => {
								const isFirst = index === 0;
								const isLast = index === calendarCount - 1;
								const isSingleCalendar = calendarCount === 1;

								return (
									<kv-calendar
										key={index}
										mode={this.mode}
										displayPreviousMonthArrow={isFirst}
										displayNextMonthArrow={isLast}
										selectedDates={selectedDates}
										hoveredDate={this.hoveredDate}
										onHoveredDateChange={this.handleHoveredDateChange}
										disableHoveringStyling={!isHoveringStyleEnabled}
										initialDate={getCalendarInitialDate(this.displayedMonth, index)}
										onChangeMonth={isSingleCalendar ? this.handleChangeMonth : isFirst ? this.handleClickBackMonth : this.handleClickForwardMonth}
										onClickDate={this.onClickDate}
										minDate={minimumCalendarDate}
										{...getTestIdAttributes(this.testId, 'calendar', index)}
									/>
								);
							})}
						</div>
					</div>
				</kv-dropdown-base>
			</Host>
		);
	}
}
