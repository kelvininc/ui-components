import { Component, Element, Event, EventEmitter, Fragment, Host, Prop, State, Watch, h } from '@stencil/core';
import { EInputFieldType, EValidationState } from '../text-field/text-field.types';
import { EComponentSize, EIconName } from '../../types';
import { isEmpty, isNil, merge } from 'lodash-es';
import { DATE_TIME_INPUTMASK_CONFIG, DEFAULT_DATE_FORMAT, DEFAULT_PLACEHOLDER, MAX_PENDING_VALUES } from './date-time-input.config';
import { EDateTimeInputTypeStyle, IDateTimeInput, IDateTimeInputEvents } from './date-time-input.types';
import Inputmask from 'inputmask';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Text input for a date and time, with an optional label, left and right icons, input mask and help text. */
@Component({
	tag: 'kv-date-time-input',
	styleUrl: 'date-time-input.scss',
	shadow: false
})
export class KvDateTimeInput implements IDateTimeInput, IDateTimeInputEvents {
	@Element() el!: HTMLKvDateTimeInputElement;

	/** @inheritdoc */
	@Prop({ reflect: true }) label?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) inputName?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) placeholder?: string = DEFAULT_PLACEHOLDER;
	/** @inheritdoc */
	@Prop({ reflect: true }) dateFormat?: string = DEFAULT_DATE_FORMAT;
	/** @inheritdoc */
	@Prop({ reflect: true }) value?: string | null = '';
	/** @inheritdoc */
	@Prop({ reflect: true }) useInputMask: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) inputMaskPattern?: string;
	/** @inheritdoc */
	@Prop() size: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop({ reflect: true }) forcedFocus: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) highlighted: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) required: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) state: EValidationState = EValidationState.None;
	/** @inheritdoc */
	@Prop({ reflect: true }) helpText: string | string[] = [];
	/** @inheritdoc */
	@Prop({ reflect: true }) inputStyleType?: EDateTimeInputTypeStyle = EDateTimeInputTypeStyle.Separated;
	/** @inheritdoc */
	@Prop({ reflect: true }) leftIcon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) rightIcon?: EIconName;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	@State() focused = false;

	private nativeInput?: HTMLInputElement;
	/** Text in the input: the last value typed or given */
	private currentValue = '';
	/** Values emitted while typing that the `value` prop has not sent back yet */
	private pendingValues: string[] = [];

	/** @inheritdoc */
	@Event() textChange: EventEmitter<string>;
	/** @inheritdoc */
	@Event() dateTimeBlur: EventEmitter<string>;
	/** @inheritdoc */
	@Event() inputFocus: EventEmitter<FocusEvent>;
	/** @inheritdoc */
	@Event() rightIconClick: EventEmitter<void>;

	@Watch('forcedFocus')
	forcedFocusChangeHandler(newValue: boolean) {
		this.focused = newValue;

		if (!this.focused) {
			this.el.blur();
		}
	}

	/**
	 * Renders are asynchronous, so a value emitted while typing can come back after the user typed more.
	 * Writing it would revert those keystrokes, so only a value that was not typed replaces the text.
	 */
	@Watch('value')
	valueChangeHandler(newValue: string | null) {
		const value = this.toInputValue(newValue);
		const pendingIndex = this.pendingValues.lastIndexOf(value);

		if (pendingIndex !== -1) {
			this.pendingValues = this.pendingValues.slice(pendingIndex + 1);
			return;
		}

		this.pendingValues = [];
		this.currentValue = value;
	}

	@Watch('useInputMask')
	handleUseInputMask(useInputMaskValue: boolean) {
		if (useInputMaskValue) {
			this.createInputMaskInstance();
		} else if (this.nativeInput) {
			Inputmask.remove(this.nativeInput);
		}
	}

	@Watch('inputMaskPattern')
	handleInputMaskPatternChange() {
		if (this.useInputMask && this.nativeInput) {
			this.createInputMaskInstance();
		}
	}

	componentWillLoad() {
		this.focused = this.forcedFocus;
		this.currentValue = this.toInputValue(this.value);
	}

	componentDidLoad() {
		this.handleUseInputMask(this.useInputMask);
	}

	private getInputMaskConfig = (): Inputmask.Options => {
		if (this.inputMaskPattern) {
			return {
				mask: this.inputMaskPattern,
				placeholder: this.placeholder,
				showMaskOnHover: false,
				clearMaskOnLostFocus: false
			};
		}

		return merge({}, DATE_TIME_INPUTMASK_CONFIG, { inputFormat: this.dateFormat, displayFormat: this.dateFormat, placeholder: this.placeholder });
	};

	private createInputMaskInstance = () => {
		Inputmask(this.getInputMaskConfig()).mask(this.nativeInput);
	};

	private onInputHandler = ({ target }: InputEvent) => {
		const input = target as HTMLInputElement | null;

		if (!isNil(input)) {
			this.emitTextChange(input.value || '');
		}
	};

	/** Inputmask reverts the text on Escape without an input event, so the reverted text is reported here */
	private onKeyUpHandler = ({ target }: KeyboardEvent) => {
		this.emitTextChange((target as HTMLInputElement).value || '');
	};

	private emitTextChange = (value: string) => {
		if (value === this.currentValue) {
			return;
		}

		this.currentValue = value;
		// A value only comes back a render or two later, so older ones are dropped
		this.pendingValues = [...this.pendingValues.slice(1 - MAX_PENDING_VALUES), value];
		this.textChange.emit(value);
	};

	private onBlurHandler = ({ target }: FocusEvent) => {
		// Typing has stopped, so a `value` given from now on is intended and not sent back from typing
		this.pendingValues = [];
		this.dateTimeBlur.emit((target as HTMLInputElement).value);
		this.focused = false;
	};

	private onFocusHandler = (event: FocusEvent) => {
		this.focused = true;
		this.inputFocus.emit(event);
	};

	private onRightIconClickHandler = () => {
		this.rightIconClick.emit();
	};

	private toInputValue(value: string | null | undefined): string {
		return (value || '').toString();
	}

	/** Renders the optional label, the input with its left and right icons and the help text. */
	render() {
		const id = this.el.getAttribute('id');
		const value = this.currentValue;

		return (
			<Host>
				<div class="date-time-input-container">
					{this.label && <kv-form-label label={this.label} required={this.required} {...getTestIdAttributes(this.testId, 'label')} />}
					<div
						class={{
							'input-container-wrapper': true,
							[`input-container-wrapper--style-${this.inputStyleType}`]: true,
							[`input-container-wrapper--size-${this.size}`]: true,
							'focused': (this.focused || this.forcedFocus || this.highlighted) && !this.disabled,
							'invalid': this.state === EValidationState.Invalid,
							'disabled': this.disabled,
							'filled': !isEmpty(value)
						}}
					>
						<div class="input-container">
							<Fragment>
								<div
									class={{
										'left-container': true,
										'focus': this.focused || this.forcedFocus,
										'invalid': this.state === EValidationState.Invalid,
										'disabled': this.disabled,
										'filled': !isEmpty(value)
									}}
								>
									{this.leftIcon && (
										<kv-icon
											name={this.leftIcon}
											exportparts="icon"
											class={{
												// invalid: this.state === EValidationState.Invalid,
												disabled: this.disabled,
												focus: this.focused || this.forcedFocus,
												filled: !isEmpty(value)
											}}
										/>
									)}
								</div>
								<input
									id={id}
									ref={input => (this.nativeInput = input as HTMLInputElement)}
									type={EInputFieldType.Text}
									name={this.inputName}
									disabled={this.disabled}
									placeholder={this.placeholder}
									value={value}
									onInput={this.onInputHandler}
									onKeyUp={this.onKeyUpHandler}
									onBlur={this.onBlurHandler}
									onFocus={this.onFocusHandler}
									class={{ 'forced-focus': this.focused || this.forcedFocus }}
									{...getTestIdAttributes(this.testId, 'input')}
								/>
								{this.rightIcon && (
									<div
										class={{
											'right-container': true,
											'focus': this.focused || this.forcedFocus,
											'disabled': this.disabled,
											'filled': !isEmpty(value)
										}}
										onClick={this.onRightIconClickHandler}
										{...getTestIdAttributes(this.testId, 'action')}
									>
										<kv-icon
											name={this.rightIcon}
											exportparts="icon"
											class={{
												disabled: this.disabled,
												focus: this.focused || this.forcedFocus,
												filled: !isEmpty(value)
											}}
										/>
									</div>
								)}
							</Fragment>
						</div>
						{this.inputStyleType === EDateTimeInputTypeStyle.MergedLeft && <div class="input-separator"></div>}
					</div>
					<kv-form-help-text helpText={this.helpText} state={this.state} {...getTestIdAttributes(this.testId, 'help-text')} />
				</div>
			</Host>
		);
	}
}
