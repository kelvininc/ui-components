import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { EComponentSize, EIconName } from '../../types';
import { ICheckbox, ICheckboxEvents } from './checkbox.types';
import { ERadioControlType } from '../radio/radio.types';

/**
 * @part icon - The icon element.
 * @part label - The label element.
 */
@Component({
	tag: 'kv-checkbox',
	shadow: { delegatesFocus: true }
})
export class KvCheckbox implements ICheckbox, ICheckboxEvents {
	/** @inheritdoc */
	@Prop() size: EComponentSize = EComponentSize.Small;
	/** @inheritdoc */
	@Prop({ reflect: true }) checked?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) label?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) indeterminate?: boolean = false;
	/** @inheritdoc */
	@Prop() accessibleLabel?: string;
	/** @inheritdoc */
	@Prop() accessibleDescriptionElements?: readonly Element[];
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() clickCheckbox: EventEmitter<Event>;

	private getIconName = () => {
		if (this.indeterminate) {
			return EIconName.IndeterminateState;
		}

		if (this.checked) {
			return EIconName.CheckState;
		}

		return EIconName.UncheckState;
	};

	private onCheckedChange = ({ detail }: CustomEvent<Event>) => {
		this.clickCheckbox.emit(detail);
	};

	/** Renders a `kv-radio` with the checkbox role and a checked, unchecked or indeterminate icon. */
	render() {
		return (
			<Host>
				<kv-radio
					exportparts="label"
					size={this.size}
					checked={this.checked}
					label={this.label}
					disabled={this.disabled}
					accessibleLabel={this.accessibleLabel}
					accessibleDescriptionElements={this.accessibleDescriptionElements}
					controlType={ERadioControlType.Checkbox}
					indeterminate={this.indeterminate}
					onCheckedChange={this.onCheckedChange}
					testId={this.testId}
				>
					<kv-icon slot="action-icon" name={this.getIconName()} part="icon" />
				</kv-radio>
			</Host>
		);
	}
}
