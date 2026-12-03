import { Component, Event, EventEmitter, Host, Prop, h } from '@stencil/core';
import { EComponentSize } from '../../utils/types';
import { throttle } from 'lodash-es';
import { EIconName } from '../icon/icon.types';
import { DEFAULT_THROTTLE_WAIT } from '../../config';
import { ISwitchButton, ISwitchButtonEvents } from './switch-button.types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part icon-svg - The switch icon.
 * @part icon-square - The switch icon square container.
 * @part button - The switch button.
 */
@Component({
	tag: 'kv-switch-button',
	styleUrl: 'switch-button.scss',
	shadow: { delegatesFocus: true }
})
export class KvSwitchButton implements ISwitchButton, ISwitchButtonEvents {
	/** @inheritdoc */
	@Prop() accessibleLabel!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true, mutable: true }) checked: boolean = false;
	/** @inheritdoc */
	@Prop() size: EComponentSize = EComponentSize.Large;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() switchChange: EventEmitter<boolean>;

	private onSwitchClick: () => void;
	private onStateChange() {
		if (this.disabled) {
			return;
		}

		this.checked = !this.checked;
		this.switchChange.emit(this.checked);
	}

	connectedCallback() {
		this.onSwitchClick = throttle(() => this.onStateChange(), DEFAULT_THROTTLE_WAIT);
	}

	/** Renders the switch button between the left and right slots. */
	render() {
		return (
			<Host>
				<slot name="left-slot" />
				<button
					type="button"
					role="switch"
					aria-label={this.accessibleLabel}
					aria-checked={String(this.checked)}
					disabled={this.disabled}
					class={{
						'switch-button': true,
						'switch-button--disabled': this.disabled,
						'switch-button--on': this.checked,
						[`switch-button--${this.size}`]: true
					}}
					part="button"
					onClick={this.onSwitchClick}
					{...getTestIdAttributes(this.testId, 'input')}
				>
					<div class="icon-square" part="icon-square">
						<kv-icon name={EIconName.CheckState} part="icon-svg" />
					</div>
				</button>
				<slot name="right-slot" />
			</Host>
		);
	}
}
