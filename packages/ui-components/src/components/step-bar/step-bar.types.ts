import { EventEmitter } from '@stencil/core';
import { IStepIndicator } from '../step-indicator/step-indicator.types';
import { ITestId } from '../../utils/types';

export interface IStepBarStep extends IStepIndicator {
	/** (required) A unique identifier for the step */
	stepKey: number | string;
}

/** Properties of `kv-step-bar`. */
export interface IStepBar extends ITestId {
	/** (optional) Defines the label to display next to the step counter (defaults to: "Progress: ") */
	label?: string;
	/** (required) Defines the steps array to render */
	steps: IStepBarStep[];
	/** (required) Defines the current step index */
	currentStep: number;
	/** (required) Defines the percentage of steps completed */
	progressPercentage: number;
	/** (optional) Defines if the progress bar should be in an error state */
	hasError: boolean;
}

export interface IStepBarEvents {
	/** Fires when a step is clicked and emits the index */
	stepClicked: EventEmitter<number>;
}
