import { EventEmitter } from '@stencil/core';
import { ITestId } from '../../utils/types';

export interface IRangeEvents {
	/** Emitted when the value changes */
	valueChange: EventEmitter<number>;
}

/** Properties of `kv-range`. */
export interface IRange extends ITestId {
	/** (required) Range minimum value */
	min: number;
	/** (required) Range maximum value */
	max: number;
	/** (optional) Range value */
	value?: number;
	/** (optional) Range value step */
	step?: number;
	/** (optional) Hide value label */
	hideLabel?: boolean;
	/** (optional) Min label */
	minLabel?: string;
	/** (optional) Max label */
	maxLabel?: string;
	/** (optional) Hide min and max labels */
	hideMinMaxLabel?: boolean;
	/** (optional) Range input disabled */
	disabled?: boolean;
	/** (optional) Range value formatter */
	valueFormatter?: (value: number) => string;
}
