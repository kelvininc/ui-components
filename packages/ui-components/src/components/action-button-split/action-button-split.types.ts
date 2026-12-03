import { EventEmitter } from '@stencil/core';
import { EIconName, IButton } from '../../types';
import { ITestId } from '../../utils/types';

/** Properties of `kv-action-button-split`, including the shared button props, its events and the test id. */
export interface IActionButtonSplitConfig extends IButton, IButtonSplitEvents, ITestId {
	/** (required) Right button icon symbol name */
	splitIcon: EIconName;
	/** (required) (required) Button's text */
	text: string;
	/** (optional) Button's left icon symbol name */
	icon?: EIconName;
	/** (optional) Accessible name for the right, icon-only button. Default: `More options` */
	splitAccessibleLabel?: string;
}

export interface IButtonSplitEvents {
	/** Emitted when left button is clicked */
	clickLeftButton: EventEmitter<MouseEvent>;
	/** Emitted when right button is clicked */
	clickRightButton: EventEmitter<MouseEvent>;
	/** Emitted when left button is focused */
	focusLeftButton: EventEmitter<FocusEvent>;
	/** Emitted when right button is focused */
	focusRightButton: EventEmitter<FocusEvent>;
	/** Emitted when left button is blur */
	blurLeftButton: EventEmitter<FocusEvent>;
	/** Emitted when right button is blur */
	blurRightButton: EventEmitter<FocusEvent>;
}
