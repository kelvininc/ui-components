import { Component, Event, EventEmitter, Host, Prop, h } from '@stencil/core';
import { IStepBar, IStepBarEvents, IStepBarStep } from './step-bar.types';
import { DEFAULT_LABEL } from './step-bar.config';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Shows the progress through a list of steps: a label, a step counter and a progress bar with a clickable indicator per step. */
@Component({
	tag: 'kv-step-bar',
	styleUrl: 'step-bar.scss',
	shadow: true
})
export class KvStepBar implements IStepBar, IStepBarEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) label: string = DEFAULT_LABEL;
	/** @inheritdoc */
	@Prop({ reflect: true }) steps!: IStepBarStep[];
	/** @inheritdoc */
	@Prop({ reflect: true }) currentStep!: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) progressPercentage!: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) hasError: boolean = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() stepClicked: EventEmitter<number>;

	private onStepClick = (idx: number) => {
		this.stepClicked.emit(idx);
	};

	/** Renders the label, the step counter and the progress bar with an indicator per step, or nothing without steps. */
	render() {
		if (!this.steps) {
			return;
		}

		return (
			<Host>
				<div class="label-container">
					<span class="label">{this.label}</span>
					<span class="step-counter" {...getTestIdAttributes(this.testId, 'step-counter')}>
						{this.currentStep + 1}/{this.steps.length} Steps
					</span>
				</div>
				<div class="progress-bar-container">
					<kv-step-progress-bar progressPercentage={this.progressPercentage}>
						{this.steps.map(({ active, enabled, hasError, stepKey }, idx) => (
							<div class="step-indicator-container">
								<kv-step-indicator
									class="step-indicator"
									key={stepKey}
									enabled={enabled}
									active={active}
									hasError={hasError}
									isCurrent={idx === this.currentStep}
									onIndicatorClicked={this.onStepClick.bind(this, idx)}
									{...getTestIdAttributes(this.testId, 'step', idx)}
								/>
							</div>
						))}
					</kv-step-progress-bar>
				</div>
			</Host>
		);
	}
}
