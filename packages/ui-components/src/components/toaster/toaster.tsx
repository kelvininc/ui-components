import { Watch, Component, Event, Host, h, Prop, EventEmitter, State } from '@stencil/core';
import { COMPONENT_STRINGS } from '../../strings';
import { isEmpty } from 'lodash-es';
import { EToasterType, EToasterIconTypeClass, IToaster, IToasterEvents } from './toaster.types';
import { TOASTER_ANIMATION_DURATION, TYPE_ICONS } from './toaster.config';
import { EActionButtonType, EComponentSize, EIconName } from '../../types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/** Toast notification with a type icon, a message and an optional description; it can close itself after `ttl` milliseconds and fades in and out. */
@Component({
	tag: 'kv-toaster',
	styleUrl: 'toaster.scss',
	shadow: true
})
export class KvToaster implements IToaster, IToasterEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) header!: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) description?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) type!: EToasterType;
	/** @inheritdoc */
	@Prop({ reflect: true }) ttl?: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) closable: boolean = true;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;
	/** @inheritdoc */
	@Event() clickCloseButton: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() ttlExpired: EventEmitter<CloseEvent>;
	/** @inheritdoc */
	@Event() afterOpen: EventEmitter<void>;
	/** @inheritdoc */
	@Event() afterClose: EventEmitter<void>;
	/** State to store the timeout id */
	@State() timeoutID: number;
	/** Fade in animation state */
	@State() fadeInActive: boolean = false;
	/** Fade out animation state */
	@State() fadeOutActive: boolean = false;
	/** Icon of the toaster */
	@State() iconType: EToasterIconTypeClass = TYPE_ICONS[this.type];

	/** Case the type changes, the toaster updates the icon displayed */
	@Watch('type')
	updateIconType(value: string) {
		this.iconType = TYPE_ICONS[value];
	}
	/** Case the ttl changes, the toaster should clear the current setTimeout */
	@Watch('ttl')
	handleTimeout() {
		this.clearTTL();
		this.createTTL();
	}

	private clearTTL = () => {
		window.clearTimeout(this.timeoutID);
	};

	private emitAfterClose = () => {
		this.fadeInActive = false;
		this.fadeOutActive = true;

		window.setTimeout(this.afterClose.emit.bind(this), TOASTER_ANIMATION_DURATION);
	};

	private emitAfterOpen = () => {
		this.fadeOutActive = false;
		this.fadeInActive = true;

		window.setTimeout(this.afterOpen.emit.bind(this), TOASTER_ANIMATION_DURATION);
	};

	private createTTL = () => {
		if (this.ttl > 0) {
			this.timeoutID = window.setTimeout(() => {
				this.ttlExpired.emit();

				this.closeToaster();
			}, this.ttl);
		}
	};

	private closeToaster = () => {
		this.clearTTL();
		this.emitAfterClose();
	};

	private onCloseClick = (event: MouseEvent) => {
		this.closeToaster();
		this.clickCloseButton.emit(event);
	};

	componentWillLoad() {
		this.createTTL();
		this.emitAfterOpen();
	}

	disconnectedCallback() {
		this.clearTTL();
	}

	/** Renders the type icon, the header and optional description, the default slot and, when `closable`, the close button. */
	render() {
		return (
			<Host>
				<div
					class={{
						'toaster-container': true,
						'animate-fade-in': this.fadeInActive,
						'animate-fade-out': this.fadeOutActive,
						[`toaster-container--large`]: !isEmpty(this.description),
						[`toaster-type--${this.type}`]: true
					}}
				>
					<div class="toaster-icon">
						<kv-icon name={this.iconType.icon}></kv-icon>
					</div>
					<div class="message-content">
						<span class="main-message" {...getTestIdAttributes(this.testId, 'message')}>
							{this.header}
						</span>
						{!isEmpty(this.description) && <span class="secondary-message">{this.description}</span>}
					</div>
					<slot></slot>
					{this.closable && (
						<kv-action-button-text
							text=""
							accessibleLabel={COMPONENT_STRINGS.close}
							size={EComponentSize.Small}
							type={EActionButtonType.Text}
							icon={EIconName.Close}
							onClick={this.onCloseClick}
							{...getTestIdAttributes(this.testId, 'close')}
						/>
					)}
				</div>
			</Host>
		);
	}
}
