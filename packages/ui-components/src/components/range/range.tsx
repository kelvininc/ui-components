import { Component, Host, h, Prop, Element, EventEmitter, Event } from '@stencil/core';
import { IRange, IRangeEvents } from './range.types';
import { getInputOffset, getInputPercentageFromValue, getValueOffset } from './range.helper';
import { identity } from 'lodash-es';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Slider for choosing a number between a minimum and a maximum, with optional value and min/max labels. */
@Component({
	tag: 'kv-range',
	styleUrl: 'range.scss',
	shadow: true
})
export class KvRange implements IRange, IRangeEvents {
	@Element() el!: HTMLKvRangeElement;
	/** @inheritdoc */
	@Prop({ reflect: true }) min: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) max: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) value?: number = 0;
	/** @inheritdoc */
	@Prop({ reflect: true }) step?: number = 1;
	/** @inheritdoc */
	@Prop({ reflect: true }) hideLabel?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) minLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) hideMinMaxLabel?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop() valueFormatter: (value: number) => string = identity;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() valueChange: EventEmitter<number>;

	componentDidRender() {
		this.applyCssStyles();
	}

	private getRangeElement = (): HTMLInputElement => {
		return this.el.shadowRoot.querySelector('input');
	};

	private getInputValue = (element: HTMLInputElement) => {
		return parseInt(element.value);
	};

	get displayMinLabel() {
		return this.minLabel || `${this.min}`;
	}

	get displayMaxLabel() {
		return this.maxLabel || `${this.max}`;
	}

	private applyCssStyles = () => {
		const rangeInputValue = this.getRangeElement();

		const inputValue = this.getInputValue(rangeInputValue);
		const percentage = getInputPercentageFromValue(inputValue, this.min, this.max);
		const inputOffSet = getInputOffset(percentage);

		if (!this.hideLabel) {
			const selector = this.el.shadowRoot.getElementById('select-value');
			const valueOffset = getValueOffset(percentage, inputValue);
			selector.style.left = percentage + '%';
			selector.style.marginLeft = valueOffset + 'px';
		}

		rangeInputValue.style.background = `linear-gradient(90deg, var(--slider-background-filled${
			this.disabled ? '-disabled' : ''
		}) calc(${percentage}% + ${inputOffSet}px), var(--slider-background-empty) calc(${percentage}% + ${inputOffSet}px))`;
	};

	private onInputChange = () => {
		const inputValue = this.getInputValue(this.getRangeElement());
		this.valueChange.emit(inputValue);
	};

	/** Renders the native range input, the formatted value label and the min/max labels unless they are hidden. */
	render() {
		return (
			<Host>
				<div class={{ 'range-container': true, 'has-label': !this.hideLabel }}>
					<input
						id="slider"
						class="slider"
						type="range"
						min={this.min}
						max={this.max}
						step={this.step}
						value={this.value}
						disabled={this.disabled}
						onInput={this.onInputChange}
						{...getTestIdAttributes(this.testId, 'input')}
					/>
					{!this.hideLabel && (
						<span id="select-value" class={{ 'select-value': true, 'disabled': this.disabled }} {...getTestIdAttributes(this.testId, 'value')}>
							{this.valueFormatter(this.value)}
						</span>
					)}
					{!this.hideMinMaxLabel && (
						<div class="range-min-max">
							<span {...getTestIdAttributes(this.testId, 'min')}>{this.displayMinLabel}</span>
							<span {...getTestIdAttributes(this.testId, 'max')}>{this.displayMaxLabel}</span>
						</div>
					)}
				</div>
			</Host>
		);
	}
}
