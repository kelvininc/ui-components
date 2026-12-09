import { Component, Host, h, Prop, Event, EventEmitter, Element, Fragment, Method, forceUpdate } from '@stencil/core';
import { isNil, omitBy } from 'lodash-es';
import { CLEAR_SELECTION_LABEL, SELECT_ALL_LABEL } from './select.config';
import { ISelect, ISelectEvents } from './select.types';
import { hasAnyVisibleElement, hasSlottedContent } from './select.helper';
import { EActionButtonType, EComponentSize } from '../../types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part select - The select container.
 * @part header - The header container with the search, the selection actions and the header labels.
 * @part options - The container of the options.
 */
@Component({
	tag: 'kv-select',
	styleUrl: 'select.scss',
	shadow: true
})
export class KvSelect implements ISelect, ISelectEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) searchable?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchValue?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionClearable?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionClearEnabled?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) clearSelectionLabel?: string = CLEAR_SELECTION_LABEL;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionAll?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionAllEnabled?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectAllLabel?: string = SELECT_ALL_LABEL;
	/** @inheritdoc */
	@Prop({ reflect: true }) minHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) minWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) hasLabelContent?: boolean = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() searchChange: EventEmitter<string>;
	/** @inheritdoc */
	@Event() clearSelection: EventEmitter<void>;
	/** @inheritdoc */
	@Event() selectAll: EventEmitter<void>;

	@Element() el: HTMLKvSelectElement;

	private searchRef?: HTMLKvSearchElement | null;

	/** Focuses the search text field */
	@Method()
	async focusSearch() {
		this.searchRef?.focusInput();
	}

	private onSearchChange = (event: CustomEvent<string>) => {
		event.stopPropagation();
		this.searchChange.emit(event.detail);
	};

	private onClearSelection = () => {
		this.clearSelection.emit();
	};

	private onSelectAll = () => {
		this.selectAll.emit();
	};

	private get customStyle() {
		return omitBy(
			{
				'--select-max-height': this.maxHeight,
				'--select-min-height': this.minHeight,
				'--select-max-width': this.maxWidth,
				'--select-min-width': this.minWidth
			},
			isNil
		);
	}

	/**
	 * Redraws when the header actions slot gets or loses content, so the actions row shows only while the slot holds
	 * something. `slotchange` fires on the slot itself and doesn't leave this shadow root, so the slot listens, not the
	 * host. A slot that a wrapper forwards into this one passes its own `slotchange` through this slot too.
	 */
	private onActionsSlotChange = (): void => forceUpdate(this);

	/** Whether the header actions slot holds content that isn't `hidden`, read again on every render. */
	private get hasActionsSlot() {
		return hasSlottedContent(this.el, 'select-header-actions');
	}

	private get hasLabelSlot() {
		return hasAnyVisibleElement(this.el, '[slot="select-header-label"]');
	}

	/** Renders the header with the search and the select all and clear actions, the slotted options and the footer. */
	render() {
		const hasLabels = this.selectionAll || this.selectionClearable || this.hasActionsSlot || this.hasLabelSlot || this.hasLabelContent;
		const hasHeader = this.searchable || hasLabels;

		return (
			<Host style={this.customStyle}>
				<div class="select-container" part="select">
					{hasHeader && (
						<div class="select-header-container" part="header">
							{this.searchable && (
								<kv-search
									ref={element => (this.searchRef = element)}
									size={EComponentSize.Small}
									value={this.searchValue}
									placeholder={this.searchPlaceholder}
									onTextChange={this.onSearchChange}
									{...getTestIdAttributes(this.testId, 'search')}
								/>
							)}
							{hasLabels && (
								<div class="search-footer">
									<div class="footer-actions">
										{this.selectionAll && (
											<kv-action-button-text
												type={EActionButtonType.Text}
												// The prop default only applies on first render: a caller that later removes its label sets it to `undefined`
												text={this.selectAllLabel ?? SELECT_ALL_LABEL}
												onClickButton={this.onSelectAll}
												{...getTestIdAttributes(this.testId, 'select-all')}
												disabled={!this.selectionAllEnabled}
											/>
										)}
										{this.selectionClearable && (
											<Fragment>
												{this.selectionAll && <div class="divider" />}
												<kv-action-button-text
													type={EActionButtonType.Text}
													text={this.clearSelectionLabel ?? CLEAR_SELECTION_LABEL}
													onClickButton={this.onClearSelection}
													{...getTestIdAttributes(this.testId, 'clear')}
													disabled={!this.selectionClearEnabled}
												/>
												{this.hasActionsSlot && <div class="divider" />}
											</Fragment>
										)}
										<slot name="select-header-actions" onSlotchange={this.onActionsSlotChange} />
									</div>
									<slot name="select-header-label" />
								</div>
							)}
						</div>
					)}
					<div class="select-options-container" part="options">
						<slot></slot>
					</div>
					<div>
						<slot name="select-footer" />
					</div>
				</div>
				{/* Without the actions row, the slot still takes content added later, hidden until the row is drawn */}
				{!hasLabels && (
					<div hidden>
						<slot name="select-header-actions" onSlotchange={this.onActionsSlotChange} />
					</div>
				)}
			</Host>
		);
	}
}
