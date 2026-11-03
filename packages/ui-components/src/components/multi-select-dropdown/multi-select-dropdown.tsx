import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { EIconName } from '../icon/icon.types';
import { EValidationState, ITextField } from '../text-field/text-field.types';
import { IMultiSelectDropdown, IMultiSelectDropdownEvents } from './multi-select-dropdown.types';

import { MINIMUM_SEARCHABLE_OPTIONS } from './multi-select-dropdown.config';
import { getBadgeLabelValue, getDropdownDisplayValue } from './multi-select-dropdown.helper';
import { CustomCssClass, ECreateOptionStatus, EComponentSize, ICreateOptionState, IIllustrationMessage, ISelectCreateOption } from '../../types';
import { getCssStyle } from '../utils';
import { ISelectMultiOptions } from '../select-multi-options/select-multi-options.types';
import { DEFAULT_SEARCH_DEBOUNCE_IN_MS } from '../select-multi-options/select-multi-options.config';
import { getClassMap } from '../../utils/css-class.helper';
import { ComputePositionConfig } from '@floating-ui/dom';
import { DEFAULT_DROPDOWN_Z_INDEX } from '../../globals/config';
import { isOwnOpenStateRequest } from '../dropdown/dropdown.helper';
import { isEmpty, merge } from 'lodash-es';

/** A dropdown for selecting several options from a searchable list, with optional select all, clear and option creation. */
@Component({
	tag: 'kv-multi-select-dropdown',
	styleUrl: 'multi-select-dropdown.scss',
	shadow: false
})
export class KvMultiSelectDropdown implements IMultiSelectDropdown, IMultiSelectDropdownEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) placeholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true, mutable: true }) isOpen?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) loading?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) icon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchable?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchDebounce?: number = DEFAULT_SEARCH_DEBOUNCE_IN_MS;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionClearable?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) clearSelectionLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) required?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) label?: string;
	/** @inheritdoc */
	@Prop() accessibleLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) displayValue?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) displayPrefix?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) badge?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) errorState?: EValidationState;
	/** @inheritdoc */
	@Prop({ reflect: true }) helpText?: string | string[] = [];
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) noDataAvailableConfig?: IIllustrationMessage;
	/** @inheritdoc */
	@Prop({ reflect: true }) noResultsFoundConfig?: IIllustrationMessage;
	/** @inheritdoc */
	@Prop({ reflect: true }) options?: ISelectMultiOptions = {};
	/** @inheritdoc */
	@Prop({ reflect: true }) selectedOptions?: Record<string, boolean> = {};
	/** @inheritdoc */
	@Prop({ reflect: true }) filteredOptions?: ISelectMultiOptions;
	/** @inheritdoc */
	@Prop({ reflect: true }) minHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) minWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) inputSize?: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass?: CustomCssClass = '';
	/** @inheritdoc */
	@Prop({ reflect: false }) dropdownOptions: Partial<ComputePositionConfig>;
	/** @inheritdoc */
	@Prop({ reflect: false }) selectionAll: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: false }) selectAllLabel: string;
	/** @inheritdoc */
	@Prop({ reflect: false }) counter: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) minSearchOptions?: number = MINIMUM_SEARCHABLE_OPTIONS;
	/** @inheritdoc */
	@Prop({ reflect: true }) shortcuts?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) rangeSelection?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) showShortcuts?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) clickOutsideClose?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: false }) actionElement?: HTMLElement | null = null;
	/** @inheritdoc */
	@Prop({ reflect: false }) zIndex?: number = DEFAULT_DROPDOWN_Z_INDEX;
	/** @inheritdoc */
	@Prop({ reflect: true }) inputConfig?: Partial<ITextField>;
	/** @inheritdoc */
	@Prop({ reflect: true }) autoFocus?: boolean = true; // eslint-disable-line @stencil-community/reserved-member-names
	/** @inheritdoc */
	@Prop({ reflect: true }) hideBadge?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxSelectable?: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) canAddItems?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) createInputPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) createOptionPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: false }) createOptionConfig?: Partial<Omit<ISelectCreateOption, 'value' | 'loading'>>;
	/** @inheritdoc */
	@Prop({ reflect: false }) createOptionState?: ICreateOptionState;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() optionsSelected: EventEmitter<Record<string, boolean>>;
	/** @inheritdoc */
	@Event() searchChange: EventEmitter<string>;
	/** @inheritdoc */
	@Event() clearSelection: EventEmitter<void>;
	/** @inheritdoc */
	@Event() selectAll: EventEmitter<void>;
	/** @inheritdoc */
	@Event() dismiss: EventEmitter<void>;
	/** @inheritdoc */
	@Event() clickOutside: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event({ bubbles: false }) openStateChange: EventEmitter<boolean>;
	/** @inheritdoc */
	@Event() optionCreated: EventEmitter<string>;
	/** @inheritdoc */
	@Event({ bubbles: false }) createFormToggle: EventEmitter<boolean>;

	@State() _selectionDisplayValue: string | undefined;
	@State() _searchValue: string;
	@State() _badgeLabel: string | undefined = this.badge;
	@State() isCreateFormOpen: boolean = false;

	/** The Host's element reference */
	@Element() el: HTMLKvMultiSelectDropdownElement;

	@Watch('badge')
	badgeChangeHandler() {
		this.calculateBadgeValue();
	}

	@Watch('options')
	@Watch('selectedOptions')
	@Watch('displayValue')
	labelValueHandler() {
		this.calculateLabelValue();
		this.calculateBadgeValue();
	}

	@Watch('isOpen')
	isOpenChangeHandler(isOpen: boolean) {
		// Closed through the prop, the dropdown drops its search as its own close does. Its own close has
		// already done so by the time it sets the prop, which makes this a no-op.
		if (!isOpen) {
			this.resetOnClose();
		}
	}

	/**
	 * Focuses the dropdown trigger without changing its open state or selection.
	 * @param canFocus Optional live check passed through to the trigger's focus method.
	 */
	@Method()
	async setFocus(canFocus?: () => boolean): Promise<void> {
		if (canFocus?.() !== false) await this.dropdownRef?.setFocus(canFocus);
	}

	/** Focuses the search text field */
	@Method()
	async focusSearch() {
		this.selectRef?.focusSearch();
	}

	componentWillLoad() {
		this.calculateLabelValue();
		this.calculateBadgeValue();
	}

	private selectRef?: HTMLKvSelectMultiOptionsElement | null;
	private dropdownRef?: HTMLKvDropdownElement;

	private onOptionsSelected = ({ detail: newOptions }: CustomEvent<Record<string, boolean>>): void => {
		this.optionsSelected.emit(newOptions);
	};

	private onSearchChange = ({ detail: searchValue }: CustomEvent<string>): void => {
		this.setSearch(searchValue);
	};

	private onClearSelection = (event: CustomEvent<void>): void => {
		event.stopPropagation();

		this.clearSelection.emit();
		this.calculateLabelValue();
	};

	private onSelectAll = (event: CustomEvent<void>): void => {
		event.stopPropagation();
		this.selectAll.emit();
		this.calculateLabelValue();
	};

	private onDismiss = (): void => {
		this.setOpenState(false);
		this.dismiss.emit();
	};

	private onOpenStateChange = (event: CustomEvent<boolean>): void => {
		// A dropdown or a toggle tip slotted into the trigger emits an `openStateChange` of its own, which
		// bubbles through this one: it is neither acted on here nor stopped below.
		if (!isOwnOpenStateRequest(event, this.dropdownRef)) {
			return;
		}

		// This dropdown's own request comes from its `kv-dropdown-base` and bubbles through it too: stopped
		// here, a host listening on this element is told the open state once, by the emit below, and not twice.
		event.stopPropagation();

		// A create being submitted holds the dropdown open: neither the trigger nor a click outside closes it.
		if (!event.detail && this.isCreateBusy) {
			return;
		}

		this.setOpenState(event.detail);
	};

	private onOptionCreated = (event: CustomEvent<string>): void => {
		event.stopPropagation();
		this.optionCreated.emit(event.detail);
	};

	private onCreateFormToggle = ({ detail: isOpen }: CustomEvent<boolean>): void => {
		this.isCreateFormOpen = isOpen;
		this.createFormToggle.emit(isOpen);
	};

	private setOpenState = (state: boolean): void => {
		if (state) {
			if (this.autoFocus) {
				this.focusSearchInput();
			}
		} else {
			this.setSearch('');
			this.closeCreatePopup();
		}

		this.clearHighlightedOption();
		this.isOpen = state;
		this.openStateChange.emit(state);
	};

	private resetOnClose = (): void => {
		if (!isEmpty(this._searchValue)) {
			this.setSearch('');
		}

		this.closeCreatePopup();
		this.clearHighlightedOption();
	};

	private closeCreatePopup = (): void => {
		this.selectRef?.closeCreatePopup();
	};

	private get isCreateBusy(): boolean {
		return this.isCreateFormOpen && this.createOptionState?.status === ECreateOptionStatus.Loading;
	}

	private setSearch = (searchTerm: string): void => {
		this._searchValue = searchTerm;
		this.searchChange.emit(searchTerm);
	};

	private getMaxHeight() {
		const maxHeight = getCssStyle(this.el, '--dropdown-max-height');
		return this.maxHeight ?? maxHeight;
	}

	private getMinHeight() {
		const minHeight = getCssStyle(this.el, '--dropdown-min-height');
		return this.minHeight ?? minHeight;
	}

	private getMaxWidth() {
		const maxWidth = getCssStyle(this.el, '--dropdown-max-width');
		return this.maxWidth ?? maxWidth;
	}

	private getMinWidth() {
		const minWidth = getCssStyle(this.el, '--dropdown-min-width');
		return this.minWidth ?? minWidth;
	}

	private clearHighlightedOption = (): void => {
		this.selectRef?.clearHighlightedOption();
	};

	private calculateLabelValue = (): void => {
		if (this.displayValue?.length) {
			this._selectionDisplayValue = this.displayValue;
		} else {
			this._selectionDisplayValue = getDropdownDisplayValue(this.options, this.selectedOptions);
		}
	};

	private calculateBadgeValue = (): void => {
		if (this.badge?.length) {
			this._badgeLabel = this.badge;
		} else {
			this._badgeLabel = getBadgeLabelValue(this.selectedOptions);
		}
	};

	private getInputConfig(): Partial<ITextField> {
		return merge({}, this.inputConfig, {
			label: this.label,
			accessibleLabel: this.accessibleLabel,
			value: this._selectionDisplayValue,
			valuePrefix: this.displayPrefix,
			loading: this.loading,
			icon: this.icon,
			inputDisabled: this.disabled,
			inputRequired: this.required,
			placeholder: this.placeholder,
			state: this.errorState,
			helpText: this.helpText,
			size: this.inputSize,
			badge: this._badgeLabel,
			hideBadge: this.hideBadge
		});
	}

	private focusSearchInput = () => {
		setTimeout(() => this.selectRef?.focusSearch());
	};

	connectedCallback() {
		if (this.autoFocus) {
			this.focusSearchInput();
		}
	}

	/** Renders a `kv-dropdown` whose list is a `kv-select-multi-options` with the dropdown's options, selection and slots. */
	render() {
		return (
			<Host>
				<kv-dropdown
					ref={element => (this.dropdownRef = element)}
					inputConfig={this.getInputConfig()}
					isOpen={this.isOpen}
					onOpenStateChange={this.onOpenStateChange}
					disabled={this.disabled}
					options={this.dropdownOptions}
					clickOutsideClose={this.clickOutsideClose && !this.isCreateBusy}
					actionElement={this.actionElement}
					zIndex={this.zIndex}
					testId={this.testId}
				>
					<slot name="right-slot" slot="right-slot" />
					<slot name="left-slot" slot="left-slot" />
					<slot name="dropdown-action" slot="dropdown-action" />
					<div class={getClassMap(this.customClass)}>
						<kv-select-multi-options
							ref={element => (this.selectRef = element)}
							options={this.options}
							filteredOptions={this.filteredOptions}
							selectedOptions={this.selectedOptions}
							noDataAvailableConfig={this.noDataAvailableConfig}
							noResultsFoundConfig={this.noResultsFoundConfig}
							searchable={this.searchable}
							minSearchOptions={this.minSearchOptions}
							searchValue={this._searchValue}
							searchDebounce={this.searchDebounce}
							selectionClearable={this.selectionClearable}
							clearSelectionLabel={this.clearSelectionLabel}
							selectionAll={this.selectionAll}
							selectAllLabel={this.selectAllLabel}
							searchPlaceholder={this.searchPlaceholder}
							canAddItems={this.canAddItems}
							createInputPlaceholder={this.createInputPlaceholder}
							createOptionPlaceholder={this.createOptionPlaceholder}
							createOptionConfig={this.createOptionConfig}
							createOptionState={this.createOptionState}
							maxHeight={this.getMaxHeight()}
							minHeight={this.getMinHeight()}
							maxWidth={this.getMaxWidth()}
							minWidth={this.getMinWidth()}
							counter={this.counter}
							shortcuts={this.isOpen && this.shortcuts}
							showShortcuts={this.showShortcuts}
							maxSelectable={this.maxSelectable}
							rangeSelection={this.rangeSelection}
							onSearchChange={this.onSearchChange}
							onClearSelection={this.onClearSelection}
							onOptionsSelected={this.onOptionsSelected}
							onSelectAll={this.onSelectAll}
							onOptionCreated={this.onOptionCreated}
							onCreateFormToggle={this.onCreateFormToggle}
							onDismiss={this.onDismiss}
							exportparts="select"
							testId={this.testId}
						>
							<slot name="create-new-option" slot="create-new-option" />
							<slot name="select-header-actions" slot="select-header-actions" />
							<slot name="select-header-label" slot="select-header-label" />
							<slot name="no-data-available" slot="no-data-available" />
							<slot name="no-results-found" slot="no-results-found" />
							<slot name="select-footer" slot="select-footer" />
						</kv-select-multi-options>
					</div>
				</kv-dropdown>
			</Host>
		);
	}
}
