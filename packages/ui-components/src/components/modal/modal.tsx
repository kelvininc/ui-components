import { Component, Host, h, Prop, Event, EventEmitter, Listen } from '@stencil/core';
import { CustomCssClass } from '../../types';
import { getClassMap } from '../../utils/css-class.helper';
import { EIconName } from '../icon/icon.types';
import { IModalConfig, IModalEvents } from './modal.types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part topbar - The modal's topbar section.
 * @part content - The modal's content section.
 */
@Component({
	tag: 'kv-modal',
	styleUrl: 'modal.scss',
	shadow: true
})
export class KvModal implements IModalConfig, IModalEvents {
	/** @inheritdoc */
	@Prop() headerTitle?: string;
	/** @inheritdoc */
	@Prop() showOverlay?: boolean = true;
	/** @inheritdoc */
	@Prop() showCloseButton?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass: CustomCssClass = '';
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() clickClose: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() clickOverlay: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() escapeKeyPressed: EventEmitter<KeyboardEvent>;

	@Listen('keydown', { target: 'document' })
	handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			this.escapeKeyPressed.emit(event);
		}
	}

	private onClose = (ev: MouseEvent) => {
		ev.preventDefault();
		this.clickClose.emit(ev);
	};

	private onClickOverlay = (ev: MouseEvent) => {
		ev.preventDefault();
		this.clickOverlay.emit(ev);
	};

	/** Renders the optional overlay and the modal container with its title bar, optional close button and the header, body and footer slots. */
	render() {
		return (
			<Host class={getClassMap(this.customClass)}>
				<div class={{ 'modal-overlay': this.showOverlay }} onClick={this.onClickOverlay} {...getTestIdAttributes(this.testId, 'overlay')} />
				<div class="modal-container">
					<div class="topbar" part="topbar" {...getTestIdAttributes(this.testId, 'header')}>
						<div class="title" {...getTestIdAttributes(this.testId, 'title')}>
							{this.headerTitle}
						</div>
						<div class="actions">
							<slot name="more-topbar-actions"></slot>
							{this.showCloseButton && (
								<div class="close-button" onClick={this.onClose} {...getTestIdAttributes(this.testId, 'close')}>
									<kv-icon name={EIconName.Close} />
								</div>
							)}
						</div>
					</div>
					{this.headerTitle && <div class="divider" />}
					<div class="content" part="content" {...getTestIdAttributes(this.testId, 'content')}>
						<slot name="header"></slot>
						<slot name="body"></slot>
						<slot name="footer"></slot>
					</div>
				</div>
			</Host>
		);
	}
}
