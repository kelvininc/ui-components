import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { EActionButtonType } from '../action-button/action-button.types';
import { EComponentSize } from '../../utils/types';
import { EIconName } from '../icon/icon.types';
import { IActionButtonSplitConfig } from './action-button-split.types';
import { COMPONENT_STRINGS } from '../../strings';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Split action button: a main button with text and an optional icon, joined to an icon-only button that usually opens more options. */
@Component({
	tag: 'kv-action-button-split',
	styleUrl: 'action-button-split.scss',
	shadow: { delegatesFocus: true }
})
export class KvActionButtonSplit implements IActionButtonSplitConfig {
	/** @inheritdoc */
	@Prop({ reflect: true }) splitIcon!: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) text!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) icon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) type!: EActionButtonType;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) active: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) loading: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) size: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop() accessibleLabel?: string;
	/** @inheritdoc */
	@Prop() accessibleDescriptionElements?: readonly Element[];
	/** @inheritdoc */
	@Prop() splitAccessibleLabel: string = COMPONENT_STRINGS.moreOptions;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() clickLeftButton: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() clickRightButton: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() focusLeftButton: EventEmitter<FocusEvent>;
	/** @inheritdoc */
	@Event() focusRightButton: EventEmitter<FocusEvent>;
	/** @inheritdoc */
	@Event() blurLeftButton: EventEmitter<FocusEvent>;
	/** @inheritdoc */
	@Event() blurRightButton: EventEmitter<FocusEvent>;

	private onClickLeftButton = (event: CustomEvent<MouseEvent>) => {
		this.clickLeftButton.emit(event.detail);
	};
	private onClickRightButton = (event: CustomEvent<MouseEvent>) => {
		this.clickRightButton.emit(event.detail);
	};
	private onFocusLeftButton = (event: CustomEvent<FocusEvent>) => {
		this.focusLeftButton.emit(event.detail);
	};
	private onFocusRightButton = (event: CustomEvent<FocusEvent>) => {
		this.focusRightButton.emit(event.detail);
	};
	private onBlurLeftButton = (event: CustomEvent<FocusEvent>) => {
		this.blurLeftButton.emit(event.detail);
	};
	private onBlurRightButton = (event: CustomEvent<FocusEvent>) => {
		this.blurRightButton.emit(event.detail);
	};

	/** Renders the main text button and the icon-only split button side by side, re-emitting their click, focus and blur events. */
	render() {
		return (
			<Host>
				<div class="action-button-split">
					<kv-action-button-text
						type={this.type}
						text={this.text}
						accessibleLabel={this.accessibleLabel}
						accessibleDescriptionElements={this.accessibleDescriptionElements}
						icon={this.icon}
						disabled={this.disabled}
						size={this.size}
						loading={this.loading}
						onClickButton={this.onClickLeftButton}
						onFocusButton={this.onFocusLeftButton}
						onBlurButton={this.onBlurLeftButton}
						exportparts="button"
						{...getTestIdAttributes(this.testId, 'main')}
					/>
					<kv-action-button
						type={this.type}
						disabled={this.disabled || this.loading}
						size={this.size}
						accessibleLabel={this.splitAccessibleLabel}
						onClickButton={this.onClickRightButton}
						onFocusButton={this.onFocusRightButton}
						onBlurButton={this.onBlurRightButton}
						exportparts="button"
						{...getTestIdAttributes(this.testId, 'menu')}
					>
						<kv-icon name={this.splitIcon} exportparts="icon" />
					</kv-action-button>
				</div>
			</Host>
		);
	}
}
