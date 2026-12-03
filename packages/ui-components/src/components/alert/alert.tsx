import { Component, Event, EventEmitter, Host, Prop, h } from '@stencil/core';
import { COMPONENT_STRINGS } from '../../strings';
import { EAlertType, IAlertConfig, IAlertEvents } from './alert.types';
import { ALERT_ICON_NAMES } from './alert.config';
import { EActionButtonType, EComponentSize, EIconName } from '../../types';
import { isEmpty } from 'lodash-es';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part container - The alert container.
 */
@Component({
	tag: 'kv-alert',
	styleUrl: 'alert.scss',
	shadow: true
})
export class KvAlert implements IAlertConfig, IAlertEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) type!: EAlertType;
	/** @inheritdoc */
	@Prop({ reflect: true }) size: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop({ reflect: true }) showIcon: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) label!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) description?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) closable: boolean = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() clickCloseButton: EventEmitter<MouseEvent>;

	private onCloseClick = (event: MouseEvent) => {
		this.clickCloseButton.emit(event);
	};

	/** Renders the alert box with its type icon, title, description (or `description` slot), `actions` slot, optional close button and `alert-content` slot. */
	render() {
		return (
			<Host>
				<div class="alert-container">
					<div
						part="container"
						class={{
							'alert': true,
							[`alert--type-${this.type}`]: true,
							'alert--size-small': this.size === EComponentSize.Small || !isEmpty(this.description)
						}}
					>
						<div class={{ 'main': true, 'show-icon': !!this.showIcon }}>
							<div class="information">
								{this.showIcon && <kv-icon name={ALERT_ICON_NAMES[this.type]} class="icon" />}
								<div class="text-container">
									<div class="title" {...getTestIdAttributes(this.testId, 'title')}>
										{this.label}
									</div>
									<slot name="description">
										{this.description && (
											<div class="description" {...getTestIdAttributes(this.testId, 'description')}>
												{this.description}
											</div>
										)}
									</slot>
								</div>
							</div>
							<slot name="actions"></slot>
							{this.closable && (
								<kv-action-button-text
									size={EComponentSize.Small}
									type={EActionButtonType.Text}
									icon={EIconName.Close}
									accessibleLabel={COMPONENT_STRINGS.close}
									class="close-button"
									onClick={this.onCloseClick}
									{...getTestIdAttributes(this.testId, 'close')}
								/>
							)}
						</div>
						<slot name="alert-content"></slot>
					</div>
				</div>
			</Host>
		);
	}
}
