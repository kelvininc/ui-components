import { Component, Event, EventEmitter, Prop, h, State, Watch, Listen } from '@stencil/core';
import { IWizardFooter } from '../wizard-footer/wizard-footer.types';
import { IWizardHeader } from '../wizard-header/wizard-header.types';
import { buildFooterConfig, buildHeaderConfig, ownsEnterKey } from './wizard.helper';
import { IWizard, IWizardEvents, IWizardStep, StepState, EStepState } from './wizard.types';
import { isImeComposition } from '../../utils/keyboard-event.helper';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Steps the user through a multi-step flow, with a header, the current step's content and a footer with navigation. */
@Component({
	tag: 'kv-wizard',
	styleUrl: 'wizard.scss',
	shadow: true
})
export class KvWizard implements IWizard, IWizardEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) steps!: IWizardStep[];
	/** @inheritdoc */
	@Prop({ reflect: true }) currentStep!: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) currentStepState?: StepState;
	/** @inheritdoc */
	@Prop({ reflect: true }) showHeader: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) showStepBar: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) cancelDisabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) completeBtnLabel?: string;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() goToStep: EventEmitter<number>;
	/** @inheritdoc */
	@Event() completeClick: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() cancelClick: EventEmitter<MouseEvent>;

	/** Internal header state */
	@State() currentHeader: IWizardHeader;
	/** Internal footer state */
	@State() currentFooter: IWizardFooter;

	/** Watch the `steps` property and update internal state accordingly */
	@Watch('steps')
	stepsChangeHandler(newValue: IWizardStep[]) {
		this.currentHeader = buildHeaderConfig(newValue, this.currentStep);
		this.currentFooter = buildFooterConfig(newValue, this.currentStep, this.currentStepState, this.disabled, this.cancelDisabled);
	}
	/** Watch the `currentStep` property and update internal state accordingly */
	@Watch('currentStep')
	currentStepChangeHandler(newValue: number) {
		this.currentHeader = buildHeaderConfig(this.steps, newValue);
		this.currentFooter = buildFooterConfig(this.steps, newValue, this.currentStepState, this.disabled, this.cancelDisabled);
	}
	/** Watch the `currentStepState` property and update internal state accordingly */
	@Watch('currentStepState')
	hasErrorStepChangeHandler(newValue: StepState) {
		this.currentFooter = buildFooterConfig(this.steps, this.currentStep, newValue, this.disabled, this.cancelDisabled);
	}
	/**
	 * Watch the `disabled` and `cancelDisabled` properties and update the footer. Without it the footer
	 * kept the previous value until another property changed, because a framework can set `disabled`
	 * after `steps` in the same update.
	 */
	@Watch('disabled')
	@Watch('cancelDisabled')
	footerStateChangeHandler() {
		this.currentFooter = buildFooterConfig(this.steps, this.currentStep, this.currentStepState, this.disabled, this.cancelDisabled);
	}

	componentWillLoad() {
		this.currentHeader = buildHeaderConfig(this.steps, this.currentStep);
		this.currentFooter = buildFooterConfig(this.steps, this.currentStep, this.currentStepState, this.disabled, this.cancelDisabled);
	}

	onPrevClick = () => {
		this.goToStep.emit(this.currentStep - 1);
	};

	onNextClick = () => {
		this.goToStep.emit(this.currentStep + 1);
	};

	onStepClick = ({ detail }: CustomEvent<number>) => {
		this.goToStep.emit(detail);
	};

	@Listen('keydown', { target: 'document' })
	handleKeyDown(event: KeyboardEvent) {
		if (event.key !== 'Enter') {
			return;
		}

		// An Enter a control already handled, one confirming an IME composition, and a page shortcut's
		if (event.defaultPrevented || isImeComposition(event) || event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		// Don't handle if wizard is disabled
		if (this.disabled) {
			return;
		}

		// Don't handle if current step has errors
		if (this.currentStepState?.state === EStepState.Error) {
			return;
		}

		// Don't handle if the component hasn't fully initialized
		if (!this.currentFooter) {
			return;
		}

		// Check the composed path for controls inside shadow roots that own Enter: a field confirming the
		// value typed into it, or a dropdown driving its own list, as much as a button or a link. Checked
		// after the guards above, which return without walking the path.
		if ([document.activeElement, ...event.composedPath()].some(ownsEnterKey)) {
			return;
		}

		event.preventDefault();
		if (event.repeat) {
			return;
		}

		const { completeEnabled, showCompleteBtn, nextEnabled } = this.currentFooter;

		if (showCompleteBtn) {
			// Don't handle if complete button is disabled
			if (!completeEnabled) {
				return;
			}

			// Create a synthetic mouse event for consistency with existing API
			const syntheticEvent = new MouseEvent('click', {
				bubbles: true,
				cancelable: true
			});

			return this.completeClick.emit(syntheticEvent);
		}

		if (!nextEnabled) {
			return;
		}

		// Move to next step
		return this.goToStep.emit(this.currentStep + 1);
	}

	/** Renders the header for the current step, the slotted step content and the footer with the step bar and navigation. */
	render() {
		return (
			<div class="wizard">
				{this.showHeader && (
					<div class="wizard-header">
						{this.currentHeader && (
							<kv-wizard-header {...this.currentHeader} {...getTestIdAttributes(this.testId, 'header')}>
								<slot slot="additional-header-actions" name="additional-header-actions" />
							</kv-wizard-header>
						)}
					</div>
				)}
				<div class={{ 'wizard-content': true, 'has-header': this.showHeader }} {...getTestIdAttributes(this.testId, 'content')}>
					<slot name="step-content"></slot>
				</div>
				<div class="wizard-footer">
					<kv-wizard-footer
						onPrevClick={this.onPrevClick}
						onNextClick={this.onNextClick}
						onStepClick={this.onStepClick}
						showStepBar={this.showStepBar}
						completeBtnLabel={this.completeBtnLabel}
						exportparts="footer-actions-container"
						{...this.currentFooter}
						{...getTestIdAttributes(this.testId, 'footer')}
					>
						<slot slot="additional-actions" name="additional-actions" />
					</kv-wizard-footer>
				</div>
			</div>
		);
	}
}
