import { Component, Host, Prop, h } from '@stencil/core';
import { IWizardHeader } from './wizard-header.types';
import { EIconName, ETooltipPosition } from '../../types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** The header of a wizard step: the step label, its description, an optional tip and additional actions. */
@Component({
	tag: 'kv-wizard-header',
	styleUrl: 'wizard-header.scss',
	shadow: true
})
export class KvWizardHeader implements IWizardHeader {
	/** @inheritdoc */
	@Prop({ reflect: true }) label!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) description!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) tip?: string;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** Renders the label, the description, the tip when there is one and the slotted additional header actions. */
	render() {
		return (
			<Host>
				<div class="wizard-header-container">
					<div class="left-container">
						<span class="label" {...getTestIdAttributes(this.testId, 'title')}>
							{this.label}
						</span>
						<span class="separator" />
						<span class="description" {...getTestIdAttributes(this.testId, 'description')}>
							{this.description}
						</span>
						{this.tip?.length > 0 && (
							<kv-toggle-tip text={this.tip} position={ETooltipPosition.Bottom} customClass="wizard-header-tip" {...getTestIdAttributes(this.testId, 'tip')}>
								<kv-icon name={EIconName.Info} slot="open-element-slot" />
							</kv-toggle-tip>
						)}
					</div>
					<slot name="additional-header-actions" />
				</div>
			</Host>
		);
	}
}
