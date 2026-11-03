import { Component, Host, h, Prop, EventEmitter, Event, Element, Watch } from '@stencil/core';
import { HostAttributes } from '@stencil/core/internal';
import { EToggleState, ISelectOption, ISelectOptionAction, ISelectOptionEvents } from './select-option.types';
import { LEVEL_OFFSET_PX } from './select-option.config';
import { EIconName } from '../icon/icon.types';
import { CustomCssClass, EActionButtonType, EComponentSize } from '../../types';
import { getClassMap } from '../../utils/css-class.helper';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part select-option-content - The option's content container
 * @part option-container - The option's container
 * @part checkbox - The option's checkbox
 * @part label - The option's label
 * @part icon - The option's icon
 * @part right-icon - The option's right icon
 */
@Component({
	tag: 'kv-select-option',
	styleUrl: 'select-option.scss',
	shadow: { delegatesFocus: true }
})
export class KvSelectOption implements ISelectOption, ISelectOptionEvents {
	@Element() el!: HTMLKvSelectOptionElement;
	private optionContainer?: HTMLDivElement;

	/** @inheritdoc */
	@Prop({ reflect: true }) label!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) value!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) icon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) iconTooltipText?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) rightIconTooltipText?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) description?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) rightIcon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) selected?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) highlighted?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) togglable?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectable?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) heading?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) level = 0;
	/** @inheritdoc */
	@Prop({ reflect: true }) state?: EToggleState;
	/** @inheritdoc */
	@Prop({ reflect: true }) isDirty?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass?: CustomCssClass = '';
	/** @inheritdoc */
	@Prop({ reflect: true }) customStyle?: HostAttributes['style'];
	/** @inheritdoc */
	@Prop({ reflect: true }) action?: ISelectOptionAction;
	/** @inheritdoc */
	@Prop({ reflect: true }) customAttributes?: Record<string, string> = {};
	/** (optional) Test id of the option, set with the `data-test-id` attribute. Its checkbox and action button get derived test ids. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() itemSelected: EventEmitter<string>;

	@Watch('highlighted')
	highlightedChangeHandler() {
		if (this.highlighted) {
			this.el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		}
	}

	private onItemClick = () => {
		if (this.disabled) {
			return;
		}

		this.itemSelected.emit(this.value);
	};

	private onCheckboxClick = ({ detail }: CustomEvent<Event>) => {
		// Use the same click path for Space so consumers' native click handlers also select the option.
		if (detail.type === 'keydown' && !this.disabled) this.optionContainer?.click();
	};

	/** Renders the option row: its checkbox when selectable and togglable, icon, label, right icon, description and action. */
	render() {
		return (
			<Host class={getClassMap(this.customClass)} style={{ ...this.customStyle }}>
				<div part="select-option-content">
					<div
						ref={element => (this.optionContainer = element)}
						class={{
							'select-option': true,
							'select-option--selected': this.selected,
							'select-option--highlighted': this.highlighted,
							'select-option--disabled': this.disabled,
							'select-option--selectable': this.selectable,
							'select-option--heading': this.heading,
							'select-option--with-checkbox': this.selectable && this.togglable
						}}
						part="option-container"
						onClick={this.onItemClick}
						{...this.customAttributes}
						style={{ '--level-padding-offset': `${LEVEL_OFFSET_PX * this.level}px` }}
					>
						{this.selectable && this.togglable && (
							<kv-checkbox
								size={EComponentSize.Small}
								disabled={this.disabled}
								checked={this.state === EToggleState.Selected}
								indeterminate={this.state === EToggleState.Indeterminate}
								accessibleLabel={this.label}
								onClickCheckbox={this.onCheckboxClick}
								part="checkbox"
								{...getTestIdAttributes(this.testId, 'checkbox')}
							/>
						)}
						{this.icon && (
							<div class="icon-container" part="icon">
								<kv-tooltip text={this.iconTooltipText}>
									<kv-icon name={this.icon} />
								</kv-tooltip>
							</div>
						)}
						<div class="text-container">
							<div class="left-content">
								{this.isDirty && <kv-dirty-dot />}
								<kv-tooltip truncate text={this.label}>
									<div class="item-label" part="label">
										{this.label}
									</div>
								</kv-tooltip>
							</div>
							{(this.description || this.rightIcon || this.action) && (
								<div class="right-content">
									{(this.description || this.rightIcon) && (
										<div class="group">
											{this.rightIcon && (
												<kv-tooltip text={this.rightIconTooltipText}>
													<div class="item-right-icon" part="right-icon">
														<kv-icon name={this.rightIcon} />
													</div>
												</kv-tooltip>
											)}
											{this.description && <div class="item-description">{this.description}</div>}
										</div>
									)}
									{this.action && (
										<div class="group">
											<kv-action-button-icon
												type={EActionButtonType.Tertiary}
												icon={this.action.icon}
												accessibleLabel={this.action.accessibleLabel}
												onClickButton={this.action.onClick}
												active={this.action.active}
												onClick={event => event.stopPropagation()}
												{...getTestIdAttributes(this.testId, 'action')}
											/>
										</div>
									)}
								</div>
							)}
						</div>
					</div>
					<slot />
				</div>
			</Host>
		);
	}
}
