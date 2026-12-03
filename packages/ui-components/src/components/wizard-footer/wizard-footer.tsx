import { Component, Event, EventEmitter, Host, Prop, h } from '@stencil/core';
import { IWizardFooter, IWizardFooterEvents } from './wizard-footer.types';
import { EActionButtonType, ETooltipPosition, IStepBarStep } from '../../types';
import { TOOLTIP_CUSTOM_STYLE } from './wizard-footer.config';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part footer-actions-container - the container of footer stepper and additional actions
 */
@Component({
	tag: 'kv-wizard-footer',
	styleUrl: 'wizard-footer.scss',
	shadow: true
})
export class KvWizardFooter implements IWizardFooter, IWizardFooterEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) label: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) steps!: IStepBarStep[];
	/** @inheritdoc */
	@Prop({ reflect: true }) currentStep!: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) progressPercentage!: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) hasError: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) showStepBar?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) completeBtnLabel: string = 'Submit';
	/** @inheritdoc */
	@Prop({ reflect: true }) cancelEnabled: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) prevEnabled: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) nextEnabled: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) nextTooltip?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) completeEnabled: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) completeTooltip?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) showCancelBtn: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) showPrevBtn: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) showNextBtn: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) showCompleteBtn: boolean;

	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;
	/** @inheritdoc */
	@Event() stepClick: EventEmitter<number>;
	/** @inheritdoc */
	@Event() cancelClick: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() prevClick: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() nextClick: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() completeClick: EventEmitter<MouseEvent>;

	private onPrevClick = (event: MouseEvent) => {
		this.prevClick.emit(event);
	};

	private onNextClick = (event: MouseEvent) => {
		this.nextClick.emit(event);
	};

	private onCancelClick = (event: MouseEvent) => {
		this.cancelClick.emit(event);
	};

	private onCompleteClick = (event: MouseEvent) => {
		this.completeClick.emit(event);
	};

	private onStepClick = ({ detail }: CustomEvent<number>) => {
		this.stepClick.emit(detail);
	};

	/** Renders the step bar and additional actions, and the Cancel, Previous, Next and complete buttons the footer config shows. */
	render() {
		return (
			<Host>
				<div class="wizard-footer-container">
					<div class="actions-container" part="footer-actions-container">
						{this.showStepBar && (
							<div class="wizard-stepper">
								<kv-step-bar
									label={this.label}
									steps={this.steps}
									currentStep={this.currentStep}
									progressPercentage={this.progressPercentage}
									hasError={this.hasError}
									onStepClicked={this.onStepClick}
									testId={this.testId}
								/>
							</div>
						)}
						<slot name="additional-actions" />
					</div>
					<div class="buttons-container">
						{this.showCancelBtn && (
							<kv-action-button-text
								type={EActionButtonType.Tertiary}
								text="Cancel"
								{...getTestIdAttributes(this.testId, 'cancel')}
								disabled={!this.cancelEnabled}
								onClickButton={({ detail: event }) => this.onCancelClick(event)}
							/>
						)}
						{this.showPrevBtn && (
							<kv-action-button-text
								type={EActionButtonType.Tertiary}
								text="Previous"
								{...getTestIdAttributes(this.testId, 'previous')}
								disabled={!this.prevEnabled}
								onClickButton={({ detail: event }) => this.onPrevClick(event)}
							/>
						)}
						{this.showNextBtn && (
							<kv-tooltip position={ETooltipPosition.TopEnd} text={this.nextTooltip} customStyle={TOOLTIP_CUSTOM_STYLE}>
								<kv-action-button-text
									type={EActionButtonType.Primary}
									text="Next"
									{...getTestIdAttributes(this.testId, 'next')}
									disabled={!this.nextEnabled}
									onClickButton={({ detail: event }) => this.onNextClick(event)}
								/>
							</kv-tooltip>
						)}
						{this.showCompleteBtn && (
							<kv-tooltip position={ETooltipPosition.TopEnd} text={this.completeTooltip} customStyle={TOOLTIP_CUSTOM_STYLE}>
								<kv-action-button-text
									type={EActionButtonType.Primary}
									text={this.completeBtnLabel}
									{...getTestIdAttributes(this.testId, 'complete')}
									disabled={!this.completeEnabled}
									onClickButton={({ detail: event }) => this.onCompleteClick(event)}
								/>
							</kv-tooltip>
						)}
					</div>
				</div>
			</Host>
		);
	}
}
