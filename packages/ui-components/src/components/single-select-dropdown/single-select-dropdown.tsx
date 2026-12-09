import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { EIconName } from '../icon/icon.types';
import { EValidationState, ITextField } from '../text-field/text-field.types';
import { ISingleSelectDropdown, ISingleSelectDropdownEvents, ISelectSingleOptions } from './single-select-dropdown.types';

import { EMPTY_STRING, INVALID_VALUE_ERROR, MINIMUM_SEARCHABLE_OPTIONS, SINGLE_SELECT_CLEAR_SELECTION_LABEL } from './single-select-dropdown.config';
import { CustomCssClass, ECreateOptionStatus, EComponentSize, ICreateOptionState, IIllustrationMessage, ISelectCreateOption, ISelectOption } from '../../types';
import { getClassMap } from '../../utils/css-class.helper';
import { getCssStyle } from '../utils';
import { ComputePositionConfig } from '@floating-ui/dom';
import { buildSingleSelectOptions, getDropdownCustomCss, getDropdownDisplayIcon } from './single-select-dropdown.helper';
import { getFlattenSelectOptions } from '../../utils/select.helper';
import { DEFAULT_SEARCH_DEBOUNCE_IN_MS } from '../select-multi-options/select-multi-options.config';
import { DEFAULT_DROPDOWN_Z_INDEX } from '../../globals/config';
import { isOwnOpenStateRequest } from '../dropdown/dropdown.helper';
import { isEmpty, merge } from 'lodash-es';

/**
 * @part select - The select container.
 */
@Component({
	tag: 'kv-single-select-dropdown',
	styleUrl: 'single-select-dropdown.scss',
	shadow: false
})
export class KvSingleSelectDropdown implements ISingleSelectDropdown, ISingleSelectDropdownEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) placeholder: string;
	/** @inheritdoc */
	@Prop({ reflect: true, mutable: true }) isOpen?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) loading?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) icon?: EIconName;
	/** @inheritdoc */
	@Prop({ reflect: true }) required?: boolean = false;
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
	@Prop({ reflect: true }) errorState?: EValidationState = EValidationState.None;
	/** @inheritdoc */
	@Prop({ reflect: true }) helpText?: string | string[] = [];
	/** @inheritdoc */
	@Prop({ reflect: true }) disabled?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) inputSize?: EComponentSize = EComponentSize.Large;
	/** @inheritdoc */
	@Prop({ reflect: false }) dropdownOptions: Partial<ComputePositionConfig>;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass?: CustomCssClass = '';
	/** @inheritdoc */
	@Prop({ reflect: true }) clickOutsideClose?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: false }) actionElement?: HTMLElement | null = null;
	/** @inheritdoc */
	@Prop({ reflect: true }) options?: ISelectSingleOptions = {};
	/** @inheritdoc */
	@Prop({ reflect: true }) selectedOption?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) filteredOptions?: ISelectSingleOptions;
	/** @inheritdoc */
	@Prop({ reflect: true }) noDataAvailableConfig?: IIllustrationMessage;
	/** @inheritdoc */
	@Prop({ reflect: true }) noResultsFoundConfig?: IIllustrationMessage;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchable?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchDebounce?: number = DEFAULT_SEARCH_DEBOUNCE_IN_MS;
	/** (optional) If `true` the selected option can be cleared, whether or not a search lists it */
	@Prop({ reflect: true }) selectionClearable?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) clearSelectionLabel?: string = SINGLE_SELECT_CLEAR_SELECTION_LABEL;
	/** @inheritdoc */
	@Prop({ reflect: true }) minHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxHeight?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) minWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxWidth?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionAll?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectAllLabel?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) counter?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) minSearchOptions?: number = MINIMUM_SEARCHABLE_OPTIONS;
	/** @inheritdoc */
	@Prop({ reflect: true }) shortcuts?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) showShortcuts?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: false }) zIndex?: number = DEFAULT_DROPDOWN_Z_INDEX;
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
	/** @inheritdoc */
	@Prop({ reflect: true }) inputConfig?: Partial<ITextField>;
	/** @inheritdoc */
	@Prop({ reflect: true }) autoFocus?: boolean = true; // eslint-disable-line @stencil-community/reserved-member-names
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() optionSelected: EventEmitter<string>;
	/** @inheritdoc */
	@Event() searchChange: EventEmitter<string>;
	/** @inheritdoc */
	@Event() clearSelection: EventEmitter<void>;
	/** @inheritdoc */
	@Event() dismiss: EventEmitter<void>;
	/** @inheritdoc */
	@Event() clickOutside: EventEmitter<MouseEvent>;
	/** @inheritdoc */
	@Event() optionCreated: EventEmitter<string>;
	/** @inheritdoc */
	@Event({ bubbles: false }) openStateChange: EventEmitter<boolean>;
	/** @inheritdoc */
	@Event({ bubbles: false }) createFormToggle: EventEmitter<boolean>;

	@State() _searchValue: string;
	@State() _selectionDisplayValue: string | undefined;

	/** The Host's element reference */
	@Element() el: HTMLKvSingleSelectDropdownElement;

	@State() selectOptions: {
		total: Record<string, ISelectOption>;
		filtered: Record<string, ISelectOption>;
		flatten: Record<string, ISelectOption>;
	};
	/** The option value highlighted by keyboard navigation. This is independent of selection. Changes made by the list emit `highlightedOptionChange`. */
	@Prop({ mutable: true }) highlightedOption?: string;
	/** Highlight the first enabled, selectable option when the list opens or its current highlight is no longer in the results. Default `false`. */
	@Prop() autoHighlightFirst = false;
	/** With `shortcuts`, handle plain Escape, ArrowUp, ArrowDown and Enter from this element before its own handlers run, and stop the handled ones from reaching it: the arrows only while the list shows an enabled, selectable option, Enter only while an option is highlighted. Modified keys, IME composition and keys from unrelated elements are left alone. Without a target, shortcuts use the existing document listener. */
	@Prop() keyboardTarget?: HTMLElement;
	/** Prevent pointer selection of an option from moving focus or the text caret. Option actions keep their normal focus behavior. Pair with `autoFocus={false}` on a dropdown. Default `false`. */
	@Prop() preserveFocus = false;
	/** Emitted when navigation or result changes move the highlight, or clear it (`null`). Consumers can use the value to announce the active result while focus stays in an editor. */
	@Event() highlightedOptionChange: EventEmitter<string | null>;
	@State() isCreateFormOpen: boolean = false;

	@Watch('options')
	optionsChangeHandler() {
		this.scheduleRebuild();
	}

	@Watch('selectedOption')
	selectedOptionChangeHandler() {
		this.validateSelectedOptionValue();
		this.calculateLabelValue();
	}

	@Watch('displayValue')
	displayValueChangeHandler() {
		this.calculateLabelValue();
	}

	@Watch('filteredOptions')
	filterOptionsChangeHandler() {
		this.scheduleRebuild();
	}

	@Watch('isOpen')
	isOpenChangeHandler(isOpen: boolean) {
		// Closed through the prop, the dropdown drops its search and create form as its own close does.
		// Its own close has already done so by the time it sets the prop, which makes this a no-op.
		if (!isOpen) {
			this.resetOnClose();
		}
	}

	private rebuildScheduled = false;

	private scheduleRebuild = () => {
		if (this.rebuildScheduled) return;
		this.rebuildScheduled = true;
		queueMicrotask(() => {
			this.rebuildScheduled = false;
			this.buildSelectionOptions();
			this.calculateLabelValue();
		});
	};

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
		this.validateSelectedOptionValue();
		this.buildSelectionOptions();
		this.calculateLabelValue();
	}

	private selectRef?: HTMLKvSelectMultiOptionsElement | null;
	private dropdownRef?: HTMLKvDropdownElement;

	/**
	 * Stores the list and gives it the highlight this render passed when the two differ. Right after closing, before a
	 * render turns the list's `autoHighlightFirst` off, the list can highlight a row that this dropdown ignores because it
	 * is closed. The vdom passes a highlight only when it changes from the one last rendered, so without this the list
	 * would keep that row highlighted, and select it on Enter, while `highlightedOption` reports none. Stencil calls a
	 * `ref` after the element's other props, so the highlight reaches the list with the options this render gave it.
	 *
	 * @param element - The list, or `null` once it is removed.
	 * @param highlightedOption - The highlight this render passed to the list.
	 */
	private setSelectRef = (element: HTMLKvSelectMultiOptionsElement | null | undefined, highlightedOption: string | undefined): void => {
		this.selectRef = element;
		if (element && element.highlightedOption !== highlightedOption) element.highlightedOption = highlightedOption;
	};

	private onOptionSelected = (event: CustomEvent<string>): void => {
		event.stopPropagation();
		const { detail: selectedOptionKey } = event;
		this.selectOption(selectedOptionKey);
	};

	private onDismiss = (): void => {
		this.setOpenState(false);
		this.dismiss.emit();
	};

	private onSearchChange = ({ detail: searchTerm }: CustomEvent<string>) => {
		this.setSearch(searchTerm);
	};

	private onOpenStateChange = (event: CustomEvent<boolean>) => {
		const { detail: state } = event;

		// A dropdown or a toggle tip slotted into the trigger emits an `openStateChange` of its own, which
		// bubbles through this one: it is neither acted on here nor stopped below.
		if (!isOwnOpenStateRequest(event, this.dropdownRef)) {
			return;
		}

		// This dropdown's own request comes from its `kv-dropdown-base` and bubbles through it too: stopped
		// here, a host listening on this element is told the open state once, by the emit in `setOpenState`,
		// and not twice. It also keeps a request this dropdown refuses below from reaching a consumer
		// controlling `isOpen`.
		event.stopPropagation();

		// A create being submitted holds the dropdown open: neither the trigger nor a click outside closes it.
		if (!state && this.isCreateBusy) {
			return;
		}

		this.setOpenState(state);
	};

	private onClearSelection = (): void => {
		this.optionSelected.emit(undefined);
		this.clearSelection.emit();
		this.calculateLabelValue();
	};

	private onHighlightedOptionChange = (event: CustomEvent<string | null>): void => {
		event.stopPropagation();
		// A click can update the list's highlight after its selection has closed this dropdown.
		const value = event.detail ?? undefined;
		if ((!this.isOpen && value !== undefined) || this.highlightedOption === value) return;
		this.highlightedOption = value;
		this.highlightedOptionChange.emit(event.detail);
	};

	private onOptionCreated = (event: CustomEvent<string>): void => {
		event.stopPropagation();
		this.optionCreated.emit(event.detail);
	};

	private onCreateFormToggle = ({ detail: isOpen }: CustomEvent<boolean>): void => {
		this.isCreateFormOpen = isOpen;
		this.createFormToggle.emit(isOpen);
	};

	private selectOption = (selectedOption: string) => {
		this.optionSelected.emit(selectedOption);
		this.setOpenState(false);
	};

	private focusSearchInput = () => {
		setTimeout(() => this.selectRef?.focusSearch());
	};

	private setOpenState = (state: boolean) => {
		if (state) {
			if (this.autoFocus) {
				this.focusSearchInput();
			}
		} else {
			this.setSearch('');
			this.closeCreatePopup();
		}

		this.isOpen = state;
		this.openStateChange.emit(state);
		if (!state) this.clearHighlightedOption();
	};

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

	private getInputConfig = (): Partial<ITextField> => {
		return merge({}, this.inputConfig, {
			label: this.label,
			accessibleLabel: this.accessibleLabel,
			value: this._selectionDisplayValue,
			valuePrefix: this.displayPrefix,
			loading: this.loading,
			inputDisabled: this.disabled,
			inputRequired: this.required,
			placeholder: this.placeholder,
			state: this.errorState,
			helpText: this.helpText,
			size: this.inputSize,
			badge: this.badge,
			isDirty: this.selectedOption && this.options && this.options[this.selectedOption]?.isDirty,
			icon: getDropdownDisplayIcon(this.selectedOption, this.selectOptions.flatten) ?? this.icon,
			customStyle: getDropdownCustomCss(this.selectedOption, this.selectOptions.flatten)
		});
	};

	private clearHighlightedOption = (): void => {
		this.selectRef?.clearHighlightedOption();
	};

	private closeCreatePopup = (): void => {
		this.selectRef?.closeCreatePopup();
	};

	private resetOnClose = (): void => {
		if (!isEmpty(this._searchValue)) {
			this.setSearch('');
		}

		this.closeCreatePopup();
		if (this.highlightedOption !== undefined) {
			this.highlightedOption = undefined;
			this.highlightedOptionChange.emit(null);
		}
		this.clearHighlightedOption();
	};

	private get isCreateBusy(): boolean {
		return this.isCreateFormOpen && this.createOptionState?.status === ECreateOptionStatus.Loading;
	}

	private calculateLabelValue = (): void => {
		if (this.displayValue?.length) {
			this._selectionDisplayValue = this.displayValue;
			return;
		}

		if (this.selectedOption && this.selectOptions?.flatten[this.selectedOption]) {
			this._selectionDisplayValue = this.selectOptions.flatten[this.selectedOption].label;
			return;
		}

		this._selectionDisplayValue = undefined;
	};

	private validateSelectedOptionValue = (): void => {
		if (this.selectedOption === EMPTY_STRING) {
			throw new Error(INVALID_VALUE_ERROR);
		}
	};

	private buildSelectionOptions = (): void => {
		const selectOptions = buildSingleSelectOptions(this.options);
		const filteredSelectOptions = this.filteredOptions ? buildSingleSelectOptions(this.filteredOptions) : undefined;
		const selectFlattenOptions = getFlattenSelectOptions(selectOptions);
		this.selectOptions = {
			total: selectOptions,
			filtered: filteredSelectOptions,
			flatten: selectFlattenOptions
		};
	};

	private get selectedOptions(): Record<string, boolean> | undefined {
		return this.selectedOption ? { [this.selectedOption]: true } : {};
	}

	connectedCallback() {
		if (this.autoFocus) {
			this.focusSearchInput();
		}
	}

	/** Renders a `kv-dropdown` whose list is a `kv-select-multi-options` with the dropdown's options, selection and slots. */
	render() {
		const highlightedOption = this.highlightedOption;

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
					escapeClose={!this.keyboardTarget || !this.shortcuts || this.disabled}
					actionElement={this.actionElement}
					zIndex={this.zIndex}
					testId={this.testId}
				>
					<slot name="right-slot" slot="right-slot" />
					<slot name="left-slot" slot="left-slot" />
					<slot name="dropdown-action" slot="dropdown-action" />
					<div class={{ ...getClassMap(this.customClass), 'single-select-dropdown-slot': true }}>
						<kv-select-multi-options
							ref={element => this.setSelectRef(element, highlightedOption)}
							options={this.selectOptions.total}
							filteredOptions={this.selectOptions.filtered}
							selectedOptions={this.selectedOptions}
							noDataAvailableConfig={this.noDataAvailableConfig}
							noResultsFoundConfig={this.noResultsFoundConfig}
							searchable={this.searchable}
							minSearchOptions={this.minSearchOptions}
							searchValue={this._searchValue}
							searchDebounce={this.searchDebounce}
							selectionClearable={this.selectionClearable}
							clearHiddenSelection
							clearSelectionLabel={this.clearSelectionLabel}
							selectionAll={this.selectionAll}
							selectAllLabel={this.selectAllLabel}
							searchPlaceholder={this.searchPlaceholder}
							createInputPlaceholder={this.createInputPlaceholder}
							createOptionPlaceholder={this.createOptionPlaceholder}
							createOptionConfig={this.createOptionConfig}
							createOptionState={this.createOptionState}
							maxHeight={this.getMaxHeight()}
							minHeight={this.getMinHeight()}
							maxWidth={this.getMaxWidth()}
							minWidth={this.getMinWidth()}
							counter={this.counter}
							shortcuts={this.isOpen && this.shortcuts && !this.disabled}
							keyboardTarget={this.keyboardTarget}
							highlightedOption={highlightedOption}
							autoHighlightFirst={this.isOpen && this.autoHighlightFirst}
							preserveFocus={this.preserveFocus}
							onHighlightedOptionChange={this.onHighlightedOptionChange}
							showShortcuts={this.showShortcuts}
							rangeSelection={false}
							onSearchChange={this.onSearchChange}
							onClearSelection={this.onClearSelection}
							onOptionSelected={this.onOptionSelected}
							onOptionCreated={this.onOptionCreated}
							onCreateFormToggle={this.onCreateFormToggle}
							onDismiss={this.onDismiss}
							canAddItems={this.canAddItems}
							exportparts="select,select-option-icon"
							testId={this.testId}
						>
							<slot name="create-new-option" slot="create-new-option" />
							<slot name="select-header-actions" slot="select-header-actions" />
							<slot name="select-header-label" slot="select-header-label" />
							<slot name="no-data-available" slot="no-data-available" />
							<slot name="no-results-found" slot="no-results-found" />
							<slot name="select-footer" slot="select-footer" />
						</kv-select-multi-options>
						<slot />
					</div>
				</kv-dropdown>
			</Host>
		);
	}
}
