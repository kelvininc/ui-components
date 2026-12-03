import { Component, h, Prop, Host, Event, EventEmitter } from '@stencil/core';
import { IToggleSwitch, IToggleSwitchEvents, IToggleSwitchOption } from './toggle-switch.types';
import { EComponentSize } from '../../types';
import { getAmbiguousTestIdKeys, getItemTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part toggle-switch-option-container - Container of toggle options.
 */
@Component({
	tag: 'kv-toggle-switch',
	styleUrl: 'toggle-switch.scss',
	shadow: true
})
export class KvToggleSwitch implements IToggleSwitch, IToggleSwitchEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) options: IToggleSwitchOption[] = [];
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) size: EComponentSize = EComponentSize.Small;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectedOption?: string = '';
	/** @inheritdoc */
	@Prop({ reflect: true }) disabledButtons?: Record<string, boolean> = {};
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() checkedChange: EventEmitter<string>;

	/** Renders a `kv-toggle-button` per option, checking the selected one. */
	render() {
		const ambiguousOptionKeys = getAmbiguousTestIdKeys(this.options.map(({ value }) => value));

		return (
			<Host>
				<div class="toggle-switch-container">
					{this.options.map(option => (
						<kv-toggle-button
							part="toggle-switch-option-container"
							exportparts="toggle-button"
							icon={option.icon}
							value={option.value}
							label={option.label}
							accessibleLabel={option.accessibleLabel}
							accessibleDescriptionElements={option.accessibleDescriptionElements}
							tooltip={option.tooltip}
							size={this.size ?? option.size}
							preventDefault={option.preventDefault}
							checked={this.selectedOption === option.value}
							disabled={this.disabled || this.disabledButtons[option.value] || option.disabled}
							customAttributes={option.customAttributes}
							{...getItemTestIdAttributes(this.testId, 'option', option.value, option.customAttributes, ambiguousOptionKeys)}
						/>
					))}
				</div>
			</Host>
		);
	}
}
