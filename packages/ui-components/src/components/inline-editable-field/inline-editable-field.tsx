import { Component, Host, Element, h, Event, State, Fragment, Listen, EventEmitter, Method, Prop, Watch } from '@stencil/core';
import { COMPONENT_STRINGS } from '../../strings';
import { EActionButtonType } from '../action-button/action-button.types';
import { EIconName } from '../icon/icon.types';
import { DEFAULT_MAX_LENGTH, DELAYED_BLUR_MS } from './inline-editable-field.config';
import { TEST_ID_ATTRIBUTE, buildTestId, getTestIdAttributes } from '../../utils/test-id.helper';
import { isImeComposition } from '../../utils/keyboard-event.helper';

/** Makes its single slotted element editable in place, with discard and save actions shown while editing. */
@Component({
	tag: 'kv-inline-editable-field',
	styleUrl: 'inline-editable-field.scss'
})
export class KvInlineEditableField {
	@Element() el: HTMLKvInlineEditableFieldElement;

	private slotEl: HTMLElement;
	/** The derived test id this component set on the slotted element (never a consumer's own id). */
	private appliedEditTestId?: string;

	/**
	 * The value of the field.
	 */
	@Prop({ reflect: true }) value: string;
	/**
	 * Indicates whether the editable field is disabled.
	 */
	@Prop({ reflect: true }) disabled: boolean;
	/**
	 * The maximum length of the editable field.
	 */
	@Prop({ reflect: true }) maxLength: number = DEFAULT_MAX_LENGTH;
	/**
	 * Text displayed when the field has no value. Visible only when the slot is empty
	 * and the field is not in edit mode. Empty saves are not allowed: clearing all
	 * content and confirming reverts to the previous value.
	 */
	@Prop({ reflect: true }) placeholder?: string;
	/**
	 * (optional) Test id of the component. Set it with the `data-test-id` attribute on the host.
	 * Internal elements get derived test ids (`<testId>-<part>`). See `TEST_IDS.md` for the list.
	 * The slotted editable element gets `<testId>-edit` only when it has no `data-test-id` of its own.
	 */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/**
	 * Emitted when the content is edited.
	 */
	@Event() contentEdited: EventEmitter<string>;
	/**
	 * Emitted when the content is focused.
	 */
	@Event() contentFocused: EventEmitter<void>;
	/**
	 * Emitted when the content is blurred.
	 */
	@Event() contentBlured: EventEmitter<void>;

	/**
	 * Resets the content of the editable field.
	 */
	@Method()
	async resetContent() {
		this.discardContent();
		this.slotEl.blur();
	}

	@State() isHovering: boolean = false;
	@State() isEditing: boolean = false;
	@State() isSaving: boolean = false;
	@State() isSaveDisabled: boolean = false;
	@State() timeoutID: number;

	@Listen('mouseenter')
	handleMouseHover() {
		this.isHovering = true;
	}

	@Listen('mouseleave')
	handleMouseLeave() {
		this.isHovering = false;
	}

	@Listen('keydown', { target: 'document' })
	handleKeyDown(event: KeyboardEvent) {
		if (!this.isEditing || this.disabled || event.defaultPrevented || isImeComposition(event) || event.altKey || event.ctrlKey || event.metaKey) return;

		switch (event.key) {
			case 'Escape':
				this.slotEl.blur();
				break;
			case 'Enter':
				this.saveChanges();
				break;
			case 'Backspace':
				break;
			default:
				this.handleMaxLength(event);
		}
	}

	@Watch('disabled')
	handleDisableChange(state) {
		if (!this.slotEl) return;

		if (state) {
			this.destroyEditableContent();
		} else {
			this.initializeEditableContent();
		}
	}

	@Watch('placeholder')
	handlePlaceholderChange(placeholder: string | undefined) {
		if (!this.slotEl) return;

		if (placeholder) {
			this.slotEl.setAttribute('data-placeholder', placeholder);
		} else {
			this.slotEl.removeAttribute('data-placeholder');
		}
	}

	/** Re-syncs the derived edit test id on the slotted element when `testId` changes, unless the field is disabled or has no slotted element. */
	@Watch('testId')
	handleTestIdChange() {
		if (!this.slotEl || this.disabled) return;

		this.syncEditTestId();
	}

	/**
	 * Sets `<testId>-edit` on the slotted element, or removes the id this component set when there is no test id.
	 * A `data-test-id` the consumer set on the slotted element is never changed.
	 */
	private syncEditTestId() {
		const currentTestId = this.slotEl.getAttribute(TEST_ID_ATTRIBUTE);
		const isOwnTestId = this.appliedEditTestId !== undefined && currentTestId === this.appliedEditTestId;

		// An id the consumer set on the slotted element wins and is never touched
		if (currentTestId !== null && !isOwnTestId) {
			this.appliedEditTestId = undefined;
			return;
		}

		const editTestId = buildTestId(this.testId, 'edit');

		if (editTestId === undefined) {
			this.removeEditTestId();
			return;
		}

		this.slotEl.setAttribute(TEST_ID_ATTRIBUTE, editTestId);
		this.appliedEditTestId = editTestId;
	}

	/** Removes the derived edit test id from the slotted element if it is still the one this component set, and forgets it. */
	private removeEditTestId() {
		if (this.appliedEditTestId !== undefined && this.slotEl.getAttribute(TEST_ID_ATTRIBUTE) === this.appliedEditTestId) {
			this.slotEl.removeAttribute(TEST_ID_ATTRIBUTE);
		}

		this.appliedEditTestId = undefined;
	}

	private discardContent = () => {
		this.slotEl.innerText = this.value;
	};

	private saveChanges = () => {
		this.slotEl.blur();

		const newValue = this.slotEl.innerText;
		if (newValue.length === 0) return;

		if (newValue !== this.value) {
			this.isSaving = true;
			this.contentEdited.emit(newValue);
		}
	};

	private handleBlur = () => {
		this.slotEl.innerText = this.slotEl.innerText.trim();

		this.timeoutID = window.setTimeout(() => {
			// if saving button hasn't clicked, discard content
			if (!this.isSaving) {
				this.discardContent();
			}

			this.isEditing = false;
			this.isSaving = false;
			this.contentBlured.emit();
		}, DELAYED_BLUR_MS);
	};

	public handleFocus = () => {
		clearTimeout(this.timeoutID);

		this.isEditing = true;
		this.contentFocused.emit();
		this.checkSaveBtnDisabled();
	};

	private handleMaxLength = (event: KeyboardEvent) => {
		if (this.maxLength && this.slotEl.innerText.length >= this.maxLength) {
			event.preventDefault();
		}
	};

	private checkSaveBtnDisabled = () => {
		this.isSaveDisabled = this.slotEl.innerText.trim().length === 0;
	};

	/** Makes the slotted element editable: adds the styling class, `contenteditable` and placeholder, attaches the blur, focus and input listeners and syncs the edit test id. */
	private initializeEditableContent() {
		this.slotEl.classList.add('inline-editable-field-slot');
		this.slotEl.setAttribute('contenteditable', 'true');
		if (this.placeholder) {
			this.slotEl.setAttribute('data-placeholder', this.placeholder);
		}
		this.slotEl.addEventListener('blur', this.handleBlur);
		this.slotEl.addEventListener('focus', this.handleFocus);
		this.slotEl.addEventListener('input', this.checkSaveBtnDisabled);
		this.syncEditTestId();
	}

	/** Undoes `initializeEditableContent`: removes the styling class, `contenteditable`, placeholder, listeners and the derived edit test id. Does nothing without a slotted element. */
	private destroyEditableContent() {
		if (!this.slotEl) return;

		this.slotEl.classList.remove('inline-editable-field-slot');
		this.slotEl.removeAttribute('contenteditable');
		this.slotEl.removeAttribute('data-placeholder');
		this.slotEl.removeEventListener('blur', this.handleBlur);
		this.slotEl.removeEventListener('focus', this.handleFocus);
		this.slotEl.removeEventListener('input', this.checkSaveBtnDisabled);
		this.removeEditTestId();
	}

	componentDidLoad() {
		if (this.disabled) {
			return;
		}

		// Filter out the actions div and ensure exactly one editable child element exists
		const children = Array.from(this.el.children);
		const slottedElements = children.filter(child => !child.classList.contains('inline-editable-field-actions'));

		if (slottedElements.length !== 1) {
			console.warn('Inline editable field must have exactly one child element to be editable');
			return;
		}

		this.slotEl = slottedElements[0] as HTMLElement;
		this.initializeEditableContent();
	}

	disconnectedCallback() {
		clearTimeout(this.timeoutID);
		this.destroyEditableContent();
	}

	/** Renders only the slot when disabled; otherwise the slot plus the discard and save buttons while editing. */
	render() {
		if (this.disabled) {
			return (
				<Host>
					<slot></slot>
				</Host>
			);
		}

		return (
			<Host
				class={{
					'inline-editable-field-container': true,
					'inline-editable-field-container__hover': this.isHovering,
					'inline-editable-field-container__editing': this.isEditing
				}}
			>
				<slot></slot>
				<div
					class={{
						'inline-editable-field-actions': true,
						'inline-editable-field-actions__focus': this.isEditing
					}}
				>
					{this.isEditing && (
						<Fragment>
							<kv-action-button-icon
								type={EActionButtonType.Tertiary}
								icon={EIconName.Close}
								accessibleLabel={COMPONENT_STRINGS.discardChanges}
								onClickButton={this.discardContent}
								{...getTestIdAttributes(this.testId, 'cancel')}
							/>
							<kv-action-button-icon
								type={EActionButtonType.Tertiary}
								icon={EIconName.DoneAll}
								accessibleLabel={COMPONENT_STRINGS.saveChanges}
								disabled={this.isSaveDisabled}
								onClickButton={this.saveChanges}
								{...getTestIdAttributes(this.testId, 'confirm')}
							/>
						</Fragment>
					)}
				</div>
			</Host>
		);
	}
}
