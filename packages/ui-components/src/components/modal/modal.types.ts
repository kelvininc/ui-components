import { EventEmitter } from '@stencil/core';
import { ICustomCss } from '../../types';
import { ITestId } from '../../utils/types';

/** Properties of `kv-modal`. */
export interface IModalConfig extends ICustomCss, ITestId {
	/** (optional) Defines the modal title label */
	headerTitle?: string;
	/** (optional) Defines if the modal has an overlay background */
	showOverlay?: boolean;
	/** (optional) Defines if the modal shows the close button */
	showCloseButton?: boolean;
}

export interface IModalEvents {
	/** Emitted when the close button is clicked */
	clickClose: EventEmitter<MouseEvent>;
	/** Emitted when the overlay container is clicked */
	clickOverlay: EventEmitter<MouseEvent>;
	/** Emitted when the escape key is pressed */
	escapeKeyPressed: EventEmitter<KeyboardEvent>;
}
