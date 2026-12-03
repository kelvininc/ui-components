import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { buildDescription } from './radio-list-item.helper';
import { IRadioListItem, IRadioListItemEvents } from './radio-list-item.types';
import { EComponentSize } from '../../types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** @part label - The option's visible label */
@Component({
	tag: 'kv-radio-list-item',
	styleUrl: 'radio-list-item.scss',
	// Group options delegate host focus to their radio; a focusable header slot takes precedence.
	shadow: { delegatesFocus: true }
})
export class KvRadioListItem implements IRadioListItem, IRadioListItemEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) optionId!: string | number;
	/** @inheritdoc */
	@Prop({ reflect: true }) label?: string;
	/** @inheritdoc */
	@Prop() accessibleDescriptionElements?: readonly Element[];
	/** @inheritdoc */
	@Prop({ reflect: true }) description?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) size: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop({ reflect: true }) checked?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop() skipTabStop?: boolean = false;
	/** (optional) Test id of the option, set with the `data-test-id` attribute. Its radio and the description links get derived test ids. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() optionClick: EventEmitter<string | number>;

	/** Description split into text and `kv-link` elements for its Markdown-style links; rebuilt when `description` or `testId` changes. */
	@State() parsedDescription = buildDescription(this.description, this.testId);

	@Watch('description')
	descriptionWatcher(newValue: string, old: string) {
		if (newValue === old) return;
		this.parsedDescription = buildDescription(newValue, this.testId);
	}

	/** Rebuilds the parsed description when `testId` changes, so its links get the new derived test ids. */
	@Watch('testId')
	testIdWatcher(newValue: string, old: string) {
		if (newValue === old) return;
		this.parsedDescription = buildDescription(this.description, newValue);
	}

	private onOptionClick = (ev: Event) => {
		ev.stopPropagation();
		if (this.disabled) {
			return;
		}
		this.optionClick.emit(this.optionId);
	};

	private onRadioCheckedChange = (event: CustomEvent<Event>) => {
		event.stopPropagation();
		// Mouse clicks reach the container; Space activates through the radio's event.
		if (event.detail.type === 'keydown') this.onOptionClick(event);
	};

	/** Renders the header slot, the radio, the label, the parsed description and the additional-info slot. */
	render() {
		return (
			<Host>
				<div
					class={{
						'radio-list-item-container': true,
						'radio-list-item-container--disabled': !!this.disabled,
						'radio-list-item-container--checked': !!this.checked
					}}
					onClick={this.onOptionClick}
				>
					<slot name="header" />
					<div class={{ content: true, [`content--size-${this.size}`]: true }}>
						<kv-radio
							size={EComponentSize.Small}
							checked={this.checked}
							disabled={this.disabled}
							accessibleLabel={this.label}
							accessibleDescriptionElements={this.accessibleDescriptionElements}
							skipTabStop={this.skipTabStop}
							onCheckedChange={this.onRadioCheckedChange}
							{...getTestIdAttributes(this.testId, 'radio')}
						/>
						<div class="info">
							{/* With a `label`, the radio carries it as its name; this copy is for sight only */}
							<div class="label" part="label" aria-hidden={this.label ? 'true' : undefined}>
								<slot name="label">{this.label}</slot>
							</div>
							{this.description && <div class="description">{this.parsedDescription}</div>}
							<slot name="additional-info"></slot>
						</div>
					</div>
				</div>
			</Host>
		);
	}
}
