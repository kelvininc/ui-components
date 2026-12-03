import { Component, Element, Event, EventEmitter, Host, Method, Prop, h } from '@stencil/core';
import { IRadioList, IRadioListEvents } from './radio-list.types';
import { IRadioListItem } from '../radio-list-item/radio-list-item.types';
import { focusRadioGroup, getRadioGroupTabStop, handleRadioGroupKeyDown, RadioGroupOption } from '../../utils/radio-group.helper';
import { getAmbiguousTestIdKeys, getItemTestIdAttributes, getTestIdAttributes } from '../../utils/test-id.helper';
/**
 * @part items-container - The container for the list items
 * @part item - Each radio-list item host
 * @part item-label - Each item's visible label
 */
@Component({
	tag: 'kv-radio-list',
	styleUrl: 'radio-list.scss',
	shadow: true
})
export class KvRadioList implements IRadioList, IRadioListEvents {
	@Element() el: HTMLKvRadioListElement;

	/** @inheritdoc */
	@Prop({ reflect: true }) label?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) accessibleLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) invalid?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) options!: Omit<IRadioListItem, 'skipTabStop'>[];
	/** @inheritdoc */
	@Prop({ reflect: true }) selectedOption?: string | number;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabledOptions?: Record<string | number, boolean>;
	/** @inheritdoc */
	@Prop({ reflect: true }) required?: boolean = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() optionSelected: EventEmitter<string | number>;

	/**
	 * Focuses the selected enabled radio, or the first enabled radio when none is selected.
	 * @param canFocus Optional live check; returning false cancels focus after queued invocation.
	 */
	@Method()
	async setFocus(canFocus?: () => boolean): Promise<void> {
		if (canFocus?.() === false) return;
		const hosts = Array.from(this.el.shadowRoot?.querySelectorAll<HTMLElement>('kv-radio-list-item') ?? []);
		focusRadioGroup(this.getGroupOptions(), hosts);
	}

	private onOptionClick = ({ detail }: CustomEvent<string | number>) => {
		this.optionSelected.emit(detail);
	};

	private isOptionDisabled = (item: IRadioListItem) => !!(item.disabled || this.disabledOptions?.[item.optionId]);

	private getGroupOptions = (): RadioGroupOption[] =>
		(this.options ?? []).map(item => ({ value: item.optionId, checked: this.selectedOption === item.optionId, disabled: this.isOptionDisabled(item) }));

	private onKeyDown = (event: KeyboardEvent) => {
		const hosts = Array.from(this.el.shadowRoot?.querySelectorAll<HTMLElement>('kv-radio-list-item') ?? []);
		handleRadioGroupKeyDown(event, this.getGroupOptions(), hosts, value => this.optionSelected.emit(value));
	};

	/** Renders the optional form label and a radio group of `kv-radio-list-item` options, with a single Tab stop. */
	render() {
		const tabStop = getRadioGroupTabStop(this.getGroupOptions());
		const ambiguousItemKeys = getAmbiguousTestIdKeys((this.options ?? []).map(({ optionId }) => optionId));
		return (
			<Host>
				{this.label && <kv-form-label label={this.label} required={this.required} {...getTestIdAttributes(this.testId, 'label')} />}
				<div
					class="radio-list-items"
					part="items-container"
					role="radiogroup"
					aria-label={this.accessibleLabel || this.label}
					aria-required={this.required ? 'true' : undefined}
					aria-invalid={this.invalid ? 'true' : undefined}
					onKeyDown={this.onKeyDown}
				>
					{(this.options ?? []).map((item, index) => {
						return (
							<kv-radio-list-item
								{...item}
								part="item"
								exportparts="label: item-label"
								key={item.optionId}
								checked={this.selectedOption === item.optionId}
								disabled={this.isOptionDisabled(item)}
								skipTabStop={index !== tabStop}
								class="radio-list-item"
								onOptionClick={this.onOptionClick}
								{...getItemTestIdAttributes(this.testId, 'item', item.optionId, undefined, ambiguousItemKeys)}
							/>
						);
					})}
				</div>
			</Host>
		);
	}
}
