import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import {
	IRelativeTimeDropdownOption,
	IRelativeTimePicker,
	IRelativeTimePickerEvents,
	IRelativeTimePickerOption,
	ITimePickerRelativeTime,
	ITimePickerTimezone
} from './relative-time-picker.types';
import {
	CUSTOMIZE_INTERVAL_LABEL,
	GROUP_GAP,
	MAX_HEIGHT,
	PADDING_SIZE,
	SELECT_OPTION_HEIGHT,
	TIMEZONES_PLACEHOLDER,
	TIMEZONES_SEARCH_PLACEHOLDER,
	TIME_RANGE_UPDATE_INTERVAL
} from './relative-time-picker.config';
import { ISelectSingleOptions } from '../single-select-dropdown/single-select-dropdown.types';
import { EIconName } from '../icon/icon.types';
import { formatTimezoneName, getDefaultTimezone, getDefaultTimezones, getTimezoneOffset } from '../../utils/date';
import { buildRelativeTimeSelectOptions, buildTimezonesDropdownOptions, getSelectedKeyRange, hasRangeChanged, isScrollNeeded } from './relative-time-picker.helper';
import { CustomCssClass, EComponentSize } from '../../types';
import { isEmpty } from 'lodash-es';
import { getClassMap } from '../../utils/css-class.helper';
import { ITimezoneOffset, SelectedTimestamp } from '../time-picker/time-picker.types';
import { CUSTOM_TIME_RANGE_KEY, DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS } from '../../utils/relative-time';
import { getAmbiguousTestIdKeys, getItemTestIdAttributes, getTestIdAttributes } from '../../utils/test-id.helper';

/** Lists grouped relative time ranges to choose from, with optional custom interval and timezone selection. */
@Component({
	tag: 'kv-relative-time-picker',
	styleUrl: 'relative-time-picker.scss',
	shadow: true
})
export class KvRelativeTimePicker implements IRelativeTimePicker, IRelativeTimePickerEvents {
	private intervalID: number;

	/** @inheritdoc */
	@Prop({ reflect: true }) selectedTimeKey?: string;
	/** @inheritdoc */
	@Prop({ reflect: false }) options?: IRelativeTimePickerOption[][] = DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS;
	/** @inheritdoc */
	@Prop({ reflect: false }) selectedTimezone?: string;
	/** @inheritdoc */
	@Prop({ reflect: false }) timezones?: ITimezoneOffset[] = getDefaultTimezones();
	/** @inheritdoc */
	@Prop({ reflect: false }) customIntervalOptionEnabled?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: false }) customIntervalOptionLabel?: string = CUSTOMIZE_INTERVAL_LABEL;
	/** @inheritdoc */
	@Prop({ reflect: false }) timezoneSelectionEnabled?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) timezoneContentVisible?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) disableTimezoneSelection?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass: CustomCssClass = '';
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** State that keeps the relative options that are constantly updated if the time
	 * changes
	 */
	@State() relativeTimeOptions: IRelativeTimeDropdownOption[][] = [];
	@State() timezoneDropdownOptions: ISelectSingleOptions;

	/** State to determine if a scrollbar is needed to display all the options */
	@State() hasScroll: boolean = false;
	/** Selected option range in timestamp */
	@State() selectedOptionRange: SelectedTimestamp;

	/** @inheritdoc */
	@Event() selectedRelativeTimeChange: EventEmitter<ITimePickerRelativeTime>;
	/** @inheritdoc */
	@Event({ bubbles: false }) relativeTimeOptionClicked: EventEmitter<ITimePickerRelativeTime>;
	/** @inheritdoc */
	@Event() customizeIntervalClicked: EventEmitter<string>;
	/** @inheritdoc */
	@Event() timezoneChange: EventEmitter<ITimePickerTimezone>;
	/** @inheritdoc */
	@Event() timezoneInputClicked: EventEmitter<boolean>;
	/** @inheritdoc */
	@Event({ bubbles: false }) timezoneDropdownStateChange: EventEmitter<boolean>;

	@Watch('options')
	handleRelativeTimeOptionsChanges() {
		const optionsToBuild = this.options ?? DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS;
		const dropdownOptions = buildRelativeTimeSelectOptions(optionsToBuild, this.getSelectedTimezone());
		this.relativeTimeOptions = dropdownOptions;

		if (!isEmpty(this.selectedTimeKey) && this.selectedTimeKey !== CUSTOM_TIME_RANGE_KEY) {
			const currentRange = getSelectedKeyRange(dropdownOptions, this.selectedTimeKey);
			this.hasSelectedKeyRangeChanged(currentRange, this.selectedTimeKey);
		}

		if (this.relativeTimeOptions && this.relativeTimeOptions.length === 0) return;

		this.hasScroll = isScrollNeeded(this.options, this.customIntervalOptionEnabled, this.timezoneSelectionEnabled);
	}

	@Watch('timezones')
	onTimezonesChange(timezones?: ITimezoneOffset[]) {
		this.timezoneDropdownOptions = buildTimezonesDropdownOptions(timezones);
	}

	@Watch('selectedTimeKey')
	onSelectedTimeKeyChange(newKey: string) {
		if (newKey !== CUSTOM_TIME_RANGE_KEY) {
			this.selectedOptionRange = getSelectedKeyRange(this.relativeTimeOptions, this.selectedTimeKey);
		}
	}

	@Watch('selectedTimezone')
	onSelectedTimezoneChange() {
		this.handleRelativeTimeOptionsChanges();
	}

	componentWillLoad() {
		this.handleRelativeTimeOptionsChanges();
	}

	connectedCallback() {
		this.timezoneDropdownOptions = buildTimezonesDropdownOptions(this.timezones);

		this.intervalID = window.setInterval(() => {
			this.handleRelativeTimeOptionsChanges();
		}, TIME_RANGE_UPDATE_INTERVAL);
	}

	disconnectedCallback() {
		window.clearInterval(this.intervalID);
	}

	private onTimezoneSelected = ({ detail: newSelectedTimezone }: CustomEvent<string>): void => {
		this.timezoneChange.emit({
			name: newSelectedTimezone,
			offset: getTimezoneOffset(newSelectedTimezone)
		});
	};

	private onSelectRelativeOption = ({ detail: newOption }: CustomEvent<string>, range: SelectedTimestamp): void => {
		this.hasSelectedKeyRangeChanged(range, newOption);
		// Emitted unconditionally: `hasSelectedKeyRangeChanged` stays silent when neither the key nor the
		// range moved, but re-clicking the selected option is still a deliberate confirmation.
		this.relativeTimeOptionClicked.emit({ key: newOption, range });
	};

	private hasSelectedKeyRangeChanged = (newRange: SelectedTimestamp, optionSelected: string): void => {
		if (hasRangeChanged(this.selectedOptionRange, newRange) || optionSelected !== this.selectedTimeKey) {
			this.selectedOptionRange = newRange;
			this.selectedRelativeTimeChange.emit({
				key: optionSelected,
				range: newRange
			});
		}
	};

	private onSelectCustomizeIntervalOption = ({ detail: newOption }: CustomEvent<string>): void => {
		this.selectedOptionRange = [];
		this.customizeIntervalClicked.emit(newOption);
	};

	private handleShowTimezoneContent = () => {
		this.timezoneInputClicked.emit(true);
	};

	private getSelectedTimezone = (): string => {
		if (this.selectedTimezone !== undefined) {
			return this.selectedTimezone;
		}

		return getDefaultTimezone();
	};

	private getSelectedTimezoneTitle = (): string => {
		const timezone = this.getSelectedTimezone();
		return timezone ? formatTimezoneName(timezone) : '';
	};

	private onTimezoneChange = ({ detail: openState }: CustomEvent<boolean>) => {
		this.timezoneDropdownStateChange.emit(openState);
	};

	/** Renders the groups of relative time options and, when enabled, the custom interval option and the timezone dropdown. */
	render() {
		const ambiguousOptionKeys = getAmbiguousTestIdKeys(this.relativeTimeOptions.flat().map(({ value }) => value));

		return (
			<Host>
				<div
					class={{
						...getClassMap(this.customClass),
						'relative-time-container': true
					}}
					style={{
						['--max-height']: `${MAX_HEIGHT}px`,
						['--group-gap']: `${GROUP_GAP}px`
					}}
				>
					<div
						class={{
							'relative-time-selector': true,
							'relative-time-selector--has-scroll': this.hasScroll
						}}
						style={{
							['--option-height']: `${SELECT_OPTION_HEIGHT}px`,
							['--padding-size']: `${PADDING_SIZE}px`
						}}
					>
						{this.relativeTimeOptions.map((group, index) => (
							<div key={index} class="relative-time-group">
								{group.map(({ label, value, description, range }) => (
									<kv-time-picker-select-option
										key={label}
										label={label}
										value={value}
										description={description}
										selected={value === this.selectedTimeKey}
										onItemSelected={detail => this.onSelectRelativeOption(detail, range)}
										{...getItemTestIdAttributes(this.testId, 'option', value, undefined, ambiguousOptionKeys)}
									/>
								))}
							</div>
						))}
					</div>
					{this.customIntervalOptionEnabled && (
						<div class="selectable">
							<kv-select-option
								key={CUSTOM_TIME_RANGE_KEY}
								label={this.customIntervalOptionLabel ?? CUSTOMIZE_INTERVAL_LABEL}
								value={CUSTOM_TIME_RANGE_KEY}
								selected={CUSTOM_TIME_RANGE_KEY === this.selectedTimeKey}
								onItemSelected={this.onSelectCustomizeIntervalOption}
								{...getTestIdAttributes(this.testId, 'custom-interval')}
							/>
						</div>
					)}
					{this.timezoneSelectionEnabled && (
						<div class="selectable">
							<kv-input-wrapper
								contentVisible={this.timezoneContentVisible}
								contentHidden={this.disableTimezoneSelection}
								label={this.getSelectedTimezoneTitle()}
								icon={EIconName.Edit}
								onContentClick={this.handleShowTimezoneContent}
								{...getTestIdAttributes(this.testId, 'timezone')}
							>
								<kv-single-select-dropdown
									searchable
									icon={EIconName.Time}
									placeholder={TIMEZONES_PLACEHOLDER}
									inputSize={EComponentSize.Small}
									searchPlaceholder={TIMEZONES_SEARCH_PLACEHOLDER}
									options={this.timezoneDropdownOptions}
									selectedOption={this.getSelectedTimezone()}
									onOptionSelected={this.onTimezoneSelected}
									onOpenStateChange={this.onTimezoneChange}
									{...getTestIdAttributes(this.testId, 'timezone-dropdown')}
								/>
							</kv-input-wrapper>
						</div>
					)}
				</div>
			</Host>
		);
	}
}
