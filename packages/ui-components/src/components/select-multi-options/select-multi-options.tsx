import { Component, Element, Event, forceUpdate, h, Listen, Method, Prop, State, Watch } from '@stencil/core';
import type { EventEmitter } from '@stencil/core';
import type {
	ICreateOptionState,
	ISelectMultiOptions,
	ISelectMultiOptionsConfig,
	ISelectMultiOptionsEvents,
	ISelectOptionWithChildren,
	ISelectOptionsWithChildren
} from './select-multi-options.types';
import { ECreateOptionStatus } from './select-multi-options.types';
import {
	ASYNC_CREATE_SUBMIT_LOCK_IN_MS,
	CREATE_FORM_FOCUS_TARGET_SELECTOR,
	DEFAULT_ADD_OPTION_PLACEHOLDER,
	MINIMUM_SEARCHABLE_OPTIONS,
	DEFAULT_SEARCH_DEBOUNCE_IN_MS,
	DEFAULT_NO_DATA_AVAILABLE_ILLUSTRATION_CONFIG,
	SELECT_OPTION_HEIGHT_IN_PX,
	DEFAULT_NO_RESULTS_FOUND_CONFIG,
	SEARCH_TAG_NAME
} from './select-multi-options.config';
import { EToggleState } from '../select-option/select-option.types';
import { debounce, isEmpty, isNil, keyBy } from 'lodash-es';
import type { DebouncedFunc } from 'lodash-es';
import {
	buildAllOptionsSelected,
	buildPartialOptionsSelected,
	flattenSelectOptionsArray,
	getFlattenSelectOptions,
	getNextHightlightableOption,
	getPreviousHightlightableOption,
	getSelectableOptions,
	getSelectableOptionsFromArray,
	getSelectedCount
} from '../../utils/select.helper';
import {
	buildRangeSelection,
	buildSelectOptions,
	buildSelectOptionsArray,
	getRangeOptionValues,
	hasEmptyStateIllustration,
	hasFocusInput,
	hasSlottedElement,
	isAddOption
} from './select-multi-options.helper';
import { selectHelper } from '../../utils';
import { isImeComposition } from '../../utils/keyboard-event.helper';
import { canHandleDropdownEscape } from '../dropdown-base/dropdown-base.helper';
import pluralize from 'pluralize';
import type { IIllustrationMessage } from '../illustration-message/illustration-message.types';
import type { ISelectCreateOption } from '../select-create-option/select-create-option.types';
import { EValidationState } from '../text-field/text-field.types';
import type { ITextField } from '../text-field/text-field.types';
import { EComponentSize } from '../../utils/types';
import { getAmbiguousTestIdKeys, getItemTestIdAttributes, getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part select - The select container.
 */
@Component({
	tag: 'kv-select-multi-options',
	styleUrl: 'select-multi-options.scss',
	shadow: true
})
export class KvSelectMultiOptions implements ISelectMultiOptionsConfig, ISelectMultiOptionsEvents {
	/** @inheritdoc */
	@Prop({ reflect: true }) options?: ISelectMultiOptions = {};
	/** @inheritdoc */
	@Prop({ reflect: true }) filteredOptions?: ISelectMultiOptions;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectedOptions?: Record<string, boolean> = {};
	/** @inheritdoc */
	@Prop({ reflect: true }) noDataAvailableConfig?: IIllustrationMessage = DEFAULT_NO_DATA_AVAILABLE_ILLUSTRATION_CONFIG;
	/** @inheritdoc */
	@Prop({ reflect: true }) noResultsFoundConfig?: IIllustrationMessage = DEFAULT_NO_RESULTS_FOUND_CONFIG;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchable?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchValue?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) searchDebounce?: number = DEFAULT_SEARCH_DEBOUNCE_IN_MS;
	/** @inheritdoc */
	@Prop({ reflect: true }) selectionClearable?: boolean;
	/** @inheritdoc */
	@Prop({ reflect: true }) clearSelectionLabel?: string;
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
	@Prop({ reflect: true }) canAddItems?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) createInputPlaceholder?: string;
	/** @inheritdoc */
	@Prop({ reflect: true }) createOptionPlaceholder?: string = DEFAULT_ADD_OPTION_PLACEHOLDER;
	/** @inheritdoc */
	@Prop({ reflect: false }) createOptionConfig?: Partial<Omit<ISelectCreateOption, 'value' | 'loading'>>;
	/** @inheritdoc */
	@Prop({ reflect: false }) createOptionState?: ICreateOptionState;
	/** @inheritdoc */
	@Prop({ reflect: true }) maxSelectable?: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) showShortcuts?: boolean = false;
	/** @inheritdoc */
	@Prop({ reflect: true }) rangeSelection?: boolean = true;
	/** @inheritdoc */
	@Prop({ reflect: true }) clearHiddenSelection?: boolean = false;

	@Element() el: HTMLKvSelectMultiOptionsElement;

	/** @inheritdoc */
	@Event() optionsSelected: EventEmitter<Record<string, boolean>>;
	/** @inheritdoc */
	@Event() optionSelected: EventEmitter<string>;
	/** @inheritdoc */
	@Event() searchChange: EventEmitter<string>;
	/** @inheritdoc */
	@Event() clearSelection: EventEmitter<void>;
	/** @inheritdoc */
	@Event() selectAll: EventEmitter<void>;
	/** @inheritdoc */
	@Event() dismiss: EventEmitter<void>;
	/** @inheritdoc */
	@Event() optionCreated: EventEmitter<string>;
	/** @inheritdoc */
	@Event({ bubbles: false }) createFormToggle: EventEmitter<boolean>;

	@Listen('valueChanged')
	valueChangedOptionHandler({ detail: newValue }: CustomEvent<string>) {
		this.createdOptionValue = newValue;
		// An edited value is no longer the one that failed, and it may be submitted again
		this.isCreateValueEdited = true;
		this.unlockAsyncSubmit();
	}
	@Listen('clickCreate')
	clickCreateOptionHandler() {
		if (this.isCreateLoading || this.isAsyncSubmitLocked) {
			return;
		}

		this.resetRangeSelection();

		if (this.isCreateAsync) {
			// The consumer reports through `createOptionState` how the submit goes. Until that report can
			// have arrived, this lock holds off a second submit. All of it is set up before the event,
			// since a listener may report back synchronously, from within it.
			this.submittedOptionValue = this.createdOptionValue;
			this.isCreateValueEdited = false;
			this.isAwaitingCreateState = true;
			this.lockAsyncSubmit();
			this.optionCreated.emit(this.createdOptionValue);
			return;
		}

		this.optionCreated.emit(this.createdOptionValue);
		this.optionSelected.emit(this.createdOptionValue);
		this.closeCreateForm(false);
	}
	@Listen('clickCancel')
	cancelCreateOptionHandler() {
		if (this.isCreateLoading) {
			return;
		}

		this.closeCreateForm(true);
	}

	/** The options built from `options`: every option, flattened and selectable, and the ones the list currently shows after search and filtering. */
	@State() selectOptions: {
		totalFlatten: ISelectOptionsWithChildren;
		currentFlatten: ISelectOptionWithChildren[];
		totalSelectable: ISelectOptionsWithChildren;
		currentSelectable: ISelectOptionWithChildren[];
		searchAvailable: boolean;
		/** Option keys that slugify to another option's key, among every configured option, so no derived id names two options. */
		ambiguousTestIdKeys: ReadonlySet<string>;
	};
	/** The option value highlighted by keyboard navigation. This is independent of selection. Changes made by the list emit `highlightedOptionChange`. */
	@Prop({ mutable: true }) highlightedOption?: string;
	/** Highlight the first enabled, selectable option when the list opens or its current highlight is no longer in the results. Default `false`. */
	@Prop() autoHighlightFirst = false;
	/** With `shortcuts`, handle plain Escape, ArrowUp, ArrowDown and Enter from this element before its own handlers run, and stop the handled ones from reaching it: the arrows only while the list shows an enabled, selectable option, Enter only while an option is highlighted. Modified keys, IME composition and keys from unrelated elements are left alone. Without a target, shortcuts use the existing document listener. */
	@Prop() keyboardTarget?: HTMLElement;
	/** Prevent pointer selection of an option from moving focus or the text caret. Option actions keep their normal focus behavior. Pair with `autoFocus={false}` on a dropdown. Default `false`. */
	@Prop() preserveFocus = false;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;
	/** Emitted when navigation or result changes move the highlight, or clear it (`null`). Consumers can use the value to announce the active result while focus stays in an editor. */
	@Event() highlightedOptionChange: EventEmitter<string | null>;
	@State() debouncedSearchValue?: string;
	@State() isCreating: boolean = false;
	@State() createdOptionValue: string = '';
	@State() isCreateValueEdited: boolean = false;
	@State() isAwaitingCreateState: boolean = false;

	private rebuildScheduled = false;
	private rangeSelectionAnchor?: string;
	private isAsyncSubmitLocked = false;
	private asyncSubmitLockTimer?: ReturnType<typeof setTimeout>;
	// The value of the open form's latest asynchronous submit
	private submittedOptionValue?: string;
	private emittedCreateFormState = false;
	private pendingFocus?: 'create-form' | 'search';
	private createFormRef?: HTMLDivElement;
	private createFormSlotRef?: HTMLSlotElement;

	private scheduleRebuild = () => {
		if (this.rebuildScheduled) return;
		this.rebuildScheduled = true;
		queueMicrotask(() => {
			this.rebuildScheduled = false;
			this.buildSelectionOptions();
		});
	};

	private applySearchValue = (searchValue?: string): void => {
		this.debouncedSearchValue = searchValue;
	};

	// `debounce` captures its wait on creation, so the debouncer is rebuilt whenever `searchDebounce` changes.
	private debounceSearchValue: DebouncedFunc<(searchValue?: string) => void> = debounce(this.applySearchValue, DEFAULT_SEARCH_DEBOUNCE_IN_MS);

	private buildSearchDebouncer = (): void => {
		this.debounceSearchValue.cancel();
		this.debounceSearchValue = debounce(this.applySearchValue, this.searchDebounce);
	};

	/**
	 * Delays the term the local search filters by, so that a fast typist filters the list once
	 * instead of once per keystroke. Only the filtering waits - `searchValue` still reaches the
	 * search input immediately, keeping the typed text and the clear action responsive.
	 */
	private setDebouncedSearchValue = (searchValue?: string): void => {
		// Clearing the search restores the full list, which must never lag behind: it also happens
		// when the dropdown closes, and a pending term would reopen it still filtered. A zero wait
		// is applied straight away too, since `debounce` would still defer it to a later task.
		if (!this.searchDebounce || isEmpty(searchValue)) {
			this.debounceSearchValue.cancel();
			this.applySearchValue(searchValue);

			return;
		}

		this.debounceSearchValue(searchValue);
	};

	@Watch('searchValue')
	onSearchValueChanged(searchValue?: string) {
		this.setDebouncedSearchValue(searchValue);
	}

	@Watch('searchDebounce')
	onSearchDebounceChanged() {
		this.buildSearchDebouncer();
		this.setDebouncedSearchValue(this.searchValue);
	}

	@Watch('options')
	@Watch('filteredOptions')
	@Watch('searchable')
	@Watch('minSearchOptions')
	@Watch('debouncedSearchValue')
	@Watch('selectedOptions')
	@Watch('highlightedOption')
	@Watch('autoHighlightFirst')
	@Watch('keyboardTarget')
	@Watch('maxSelectable')
	@Watch('canAddItems')
	@Watch('createOptionPlaceholder')
	onInputsChanged(_newValue: unknown, _oldValue: unknown, propName: string) {
		if (propName === 'options') {
			this.resetRangeSelection();
		}

		if (propName === 'canAddItems' && !this.canAddItems) {
			this.closeCreateForm(false);
		}

		this.scheduleRebuild();
	}

	@Watch('createOptionState')
	onCreateOptionStateChanged(state?: ICreateOptionState, previousState?: ICreateOptionState) {
		// Whatever the consumer hands over after a submit answers it, so an error it reports again shows
		this.isAwaitingCreateState = false;

		// A consumer may hand a new object over on every render: only a new status reports anything else,
		// but for an error reported again, which answers the submit as well, so that it can be retried
		if (state?.status === previousState?.status) {
			if (state?.status === ECreateOptionStatus.Error) {
				this.unlockAsyncSubmit();
			}

			return;
		}

		// The consumer has answered the submit, which is all the lock was waiting for
		this.unlockAsyncSubmit();

		if (state?.status === ECreateOptionStatus.Success && this.isCreating) {
			this.completeCreateOption(isEmpty(state.optionKey) ? (this.submittedOptionValue ?? this.createdOptionValue) : state.optionKey);
		}
	}

	/** Rebuilds `selectOptions` from the options, the selection, the search and the highlight, and moves the highlight to an option the list still shows. */
	buildSelectionOptions() {
		const selectedCount = getSelectedCount(this.selectedOptions);
		// The add option is only ever a row of the current list, so none of the totals count it
		const selectOptions = buildSelectOptions({
			options: this.options,
			allOptions: this.options,
			selectedOptions: this.selectedOptions,
			highlightedOption: this.highlightedOption,
			maxSelectable: this.maxSelectable,
			selectedCount
		});
		const selectSelectableOptions = getSelectableOptions(selectOptions);
		const selectFlattenOptions = getFlattenSelectOptions(selectOptions);
		// Derived before the current options are built so that the search input's visibility and the
		// local filtering can never disagree: both read this single value.
		const searchAvailable = this.searchable && Object.keys(selectFlattenOptions).length >= this.minSearchOptions;
		const selectCurrentOptionsArray = buildSelectOptionsArray({
			options: this.getCurrentOptions(searchAvailable),
			allOptions: this.options,
			selectedOptions: this.selectedOptions,
			highlightedOption: this.highlightedOption,
			hasAddItem: this.canAddItems,
			createInputPlaceholder: this.createOptionPlaceholder
		});
		const selectCurrentFlattenOptions = flattenSelectOptionsArray(selectCurrentOptionsArray);
		const selectableOptions = getSelectableOptionsFromArray(selectCurrentFlattenOptions);
		const selectCurrentSelectableOptions =
			!isNil(this.keyboardTarget) || this.autoHighlightFirst ? selectableOptions.filter(option => option.selectable !== false) : selectableOptions;

		const hasHighlight = this.highlightedOption ? selectCurrentSelectableOptions.some(option => option.value === this.highlightedOption) : undefined;
		const nextHighlight = hasHighlight ? this.highlightedOption : this.autoHighlightFirst ? selectCurrentSelectableOptions[0]?.value : undefined;
		this.setHighlightedOption(nextHighlight);
		for (const option of selectCurrentFlattenOptions) {
			option.highlighted = option.value === nextHighlight;
		}

		this.selectOptions = {
			totalFlatten: selectFlattenOptions,
			currentFlatten: selectCurrentFlattenOptions,
			totalSelectable: selectSelectableOptions,
			currentSelectable: selectCurrentSelectableOptions,
			searchAvailable,
			// Every configured option counts, listed or not, so a search or filter can't change which option an id names
			ambiguousTestIdKeys: getAmbiguousTestIdKeys(this.getAllOptionValues(this.options))
		};
	}

	/**
	 * Passes a key pressed in `keyboardTarget` to `handleKeyDown` in the capture phase, before the target's own
	 * handlers run, so a key the list handles is cancelled and stopped there. Without a `keyboardTarget` it does nothing.
	 */
	@Listen('keydown', { target: 'document', capture: true })
	handleTargetKeyDown(event: KeyboardEvent) {
		if (this.keyboardTarget && event.composedPath().includes(this.keyboardTarget)) {
			this.handleKeyDown(event, true);
		}
	}

	/**
	 * Passes a key pressed anywhere in the document to `handleKeyDown` while there is no `keyboardTarget`. With one,
	 * only an Escape from inside the list comes through here; the target's keys come through `handleTargetKeyDown`.
	 */
	@Listen('keydown', { target: 'document' })
	handleDocumentKeyDown(event: KeyboardEvent) {
		if (isNil(this.keyboardTarget) || (event.key === 'Escape' && event.composedPath().includes(this.el))) this.handleKeyDown(event);
	}

	/** Handles the list's keys: Escape, Enter in a search that matches no option, and the navigation shortcuts. `fromTarget` marks a key captured from `keyboardTarget`. */
	handleKeyDown(event: KeyboardEvent, fromTarget = false) {
		if (event.defaultPrevented || isImeComposition(event)) return;
		if (event.key === 'Escape' && !canHandleDropdownEscape(this.el)) return;
		if (fromTarget && (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey)) return;

		const isCreateFormEvent = this.isCreateFormEvent(event);

		// The form closed itself on this Escape, so it handled it: the dropdown must not close on it too. An
		// Escape the form stays open on is left alone, for what is open inside it, e.g. a colour picker.
		if (event.key === 'Escape' && isCreateFormEvent && !this.isCreating) {
			event.preventDefault();
			return;
		}

		// Enter in a search that matches no option does what the add option does, shortcuts or not
		const unmatchedSearchTerm = this.getUnmatchedSearchTerm(event);
		if (unmatchedSearchTerm !== undefined) {
			event.preventDefault();
			this.openCreateForm(unmatchedSearchTerm);
			return;
		}

		// The shortcuts drive the list, which the create form replaces. A key from inside the form is
		// checked by its path too: a custom form may have closed itself on it before this runs.
		if (!this.shortcuts || this.isCreating || isCreateFormEvent) {
			return;
		}

		if (fromTarget) {
			const hasOptions = this.selectOptions.currentSelectable.length > 0;
			const hasHighlight = this.selectOptions.currentSelectable.some(option => option.value === this.highlightedOption);
			const handled = event.key === 'Escape' || (hasOptions && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) || (hasHighlight && event.key === 'Enter');
			if (!handled) return;
			event.preventDefault();
			event.stopPropagation();
		}

		switch (event.key) {
			case 'Escape':
				// Handled here, so that the dropdown doesn't close on it as well
				event.preventDefault();
				this.onDismiss();
				break;
			case 'Enter':
				this.onEnter(event.shiftKey);
				break;
			case 'ArrowUp':
				this.onNavigateUp();
				break;
			case 'ArrowDown':
				this.onNavigateDown();
				break;
		}
	}

	/** Clears the highlighted option state */
	@Method()
	async clearHighlightedOption(): Promise<void> {
		this.setHighlightedOption(undefined);
		this.resetRangeSelection();
	}

	/** Closes the create form */
	@Method()
	async closeCreatePopup(): Promise<void> {
		this.closeCreateForm(false);
	}

	/** Focuses the search text field */
	@Method()
	async focusSearch() {
		this.selectRef?.focusSearch();
	}

	componentWillLoad() {
		// Props are assigned after construction, so the debouncer only learns a consumer's wait here.
		this.buildSearchDebouncer();
		this.debouncedSearchValue = this.searchValue;
		this.buildSelectionOptions();
	}

	/**
	 * Emits `createFormToggle` when the create form has opened or closed since the last render, then moves a pending
	 * focus to the create form or to the search field (`keyboardTarget` when set). While the form is closed, it scrolls
	 * the list to the highlighted option when the highlight, its index or the list element has changed.
	 */
	componentDidRender() {
		// After the render, so that the create form is laid out when it reports being open
		if (this.emittedCreateFormState !== this.isCreating) {
			this.emittedCreateFormState = this.isCreating;
			this.createFormToggle.emit(this.isCreating);
		}

		// After the event, so the focus also finds a form that a listener mounted in response
		this.applyPendingFocus();
		if (this.isCreating) return;

		const highlightedIndex = this.selectOptions.currentFlatten.findIndex(option => option.value === this.highlightedOption);
		const shouldReveal = this.highlightedOption !== this.revealedOption || highlightedIndex !== this.revealedIndex || this.listRef !== this.revealedList;
		this.revealedOption = this.highlightedOption;
		this.revealedIndex = highlightedIndex;
		this.revealedList = this.listRef;
		if (shouldReveal && highlightedIndex >= 0) this.listRef?.scrollToIndex?.(highlightedIndex);
	}

	disconnectedCallback() {
		this.debounceSearchValue.cancel();
		this.unlockAsyncSubmit();
	}

	private selectRef?: HTMLKvSelectElement | null;
	private listRef?: HTMLKvVirtualizedListElement;
	private revealedOption?: string;
	private revealedIndex?: number;
	private revealedList?: HTMLKvVirtualizedListElement;

	private setHighlightedOption = (value?: string): void => {
		if (this.highlightedOption === value) return;
		this.highlightedOption = value;
		this.highlightedOptionChange.emit(value ?? null);
	};

	private onOptionPointerDown = (event: MouseEvent | PointerEvent): void => {
		if (!this.preserveFocus || event.button !== 0) return;
		const isAction = event.composedPath().some(element => element instanceof HTMLElement && element.localName === 'kv-action-button-icon');
		if (!isAction) event.preventDefault();
	};

	private onEnter = (isShiftKey: boolean): void => {
		if (isEmpty(this.highlightedOption)) {
			return;
		}

		this.selectOption(this.highlightedOption, this.isRangeSelectionEnabled && isShiftKey);
	};

	private onNavigateDown = (): void => {
		this.setHighlightedOption(getNextHightlightableOption(this.selectOptions.currentSelectable, this.highlightedOption));
	};

	private onNavigateUp = (): void => {
		this.setHighlightedOption(getPreviousHightlightableOption(this.selectOptions.currentSelectable, this.highlightedOption));
	};

	private onDismiss = (): void => {
		this.setHighlightedOption(undefined);
		this.resetRangeSelection();
		this.dismiss.emit();
	};

	private onSelectAll = (event: CustomEvent<void>): void => {
		event.stopPropagation();
		this.resetRangeSelection();
		this.applyPendingSearch();
		this.optionsSelected.emit({
			...this.getKeptSelectedOptions(),
			...buildAllOptionsSelected(keyBy(this.getListedSelectableOptions(), 'value'))
		});
		this.selectAll.emit();
	};

	private onClearSelection = (event: CustomEvent<void>): void => {
		event.stopPropagation();
		this.resetRangeSelection();
		this.applyPendingSearch();
		this.optionsSelected.emit(this.getKeptOnClearOptions());
		this.clearSelection.emit();
	};

	/** An action within the search debounce would act on the list before it filters, so the typed term is applied and the list rebuilt now, not on the watcher's microtask */
	private applyPendingSearch = (): void => {
		this.debounceSearchValue.flush();
		this.buildSelectionOptions();
	};

	private getListedSelectableOptions = (): ISelectOptionWithChildren[] => this.selectOptions.currentSelectable.filter(({ value }) => !isAddOption(value));

	/** The selected options Select All and Clear keep: those the list hides, by a search or `filteredOptions`, as both act only on the listed options */
	private getKeptSelectedOptions = (): Record<string, boolean> => {
		const selectedOptions = this.selectedOptions ?? {};
		const listedValues = new Set(this.selectOptions.currentFlatten.map(({ value }) => value));

		// A value that matches no option is never listed, but no search hides it either, so neither action keeps it.
		// Own keys only, so that a value like `toString` doesn't match the object's prototype, and no lodash `pickBy`,
		// which skips the keys `constructor` and `prototype` that an option's value can still be.
		return Object.keys(selectedOptions)
			.filter(value => selectedOptions[value] && Object.prototype.hasOwnProperty.call(this.selectOptions.totalFlatten, value) && !listedValues.has(value))
			.reduce<Record<string, boolean>>((keptOptions, value) => {
				keptOptions[value] = true;
				return keptOptions;
			}, {});
	};

	private getKeptOnClearOptions = (): Record<string, boolean> => (this.clearHiddenSelection ? {} : this.getKeptSelectedOptions());

	private onRenderedItemSelected = (event: CustomEvent<string>): void => {
		event.stopPropagation();
	};

	private onOptionClick = (event: MouseEvent, selectedOptionKey: string): void => {
		if (!this.selectOption(selectedOptionKey, this.isRangeSelectionEnabled && event.shiftKey)) {
			return;
		}

		if (this.shortcuts) {
			this.setHighlightedOption(selectedOptionKey);
		}
	};

	private selectOption = (selectedOptionKey: string, isShiftClick = false): boolean => {
		if (isAddOption(selectedOptionKey)) {
			this.openCreateForm();
			return true;
		}

		const selectedOption = this.selectOptions.totalFlatten[selectedOptionKey];
		if (!selectedOption || !this.canSelectOption(selectedOption, isShiftClick)) {
			return false;
		}

		this.optionSelected.emit(selectedOptionKey);

		// Check if the selected option does not have any children
		if (isEmpty(selectedOption.options)) {
			this.selectLeafOption(selectedOptionKey, isShiftClick);
			return true;
		}

		this.resetRangeSelection();
		const childrenValues = getSelectableOptions(selectedOption.options);
		switch (selectedOption.state) {
			case EToggleState.Selected:
			case EToggleState.Indeterminate:
				// de-select all children
				const newOptions = { ...(this.selectedOptions ?? {}) };
				Object.keys(childrenValues).forEach(childrenKey => delete newOptions[childrenKey]);
				this.optionsSelected.emit({ ...newOptions });
				break;

			case EToggleState.None:
				// select all children, respecting maxSelectable limit
				if (this.maxSelectable !== undefined) {
					const currentSelectedCount = getSelectedCount(this.selectedOptions);
					const partialSelection = buildPartialOptionsSelected(childrenValues, this.maxSelectable, currentSelectedCount);
					if (!partialSelection) return false;

					this.optionsSelected.emit({
						...this.selectedOptions,
						...partialSelection
					});
					return true;
				}

				this.optionsSelected.emit({
					...this.selectedOptions,
					...buildAllOptionsSelected(childrenValues)
				});
		}

		return true;
	};

	private canSelectOption = (option: ISelectOptionWithChildren, isShiftClick: boolean): boolean => {
		if (option.selectable === false) {
			return false;
		}

		if (option.disabled !== true) {
			return true;
		}

		// An option disabled only because maxSelectable is reached is still a valid range
		// endpoint: the range replaces the listed selection, which frees the slots it needs
		return isShiftClick && this.isDisabledByMaxSelectable(option.value);
	};

	private isDisabledByMaxSelectable = (optionValue: string): boolean => {
		// currentFlatten is built without maxSelectable, so it carries only intrinsic disabled state
		const listedOption = this.selectOptions.currentFlatten.find(({ value }) => value === optionValue);

		return listedOption !== undefined && listedOption.disabled !== true;
	};

	private selectLeafOption = (selectedOptionKey: string, isShiftClick: boolean): void => {
		const selectedOptions = this.selectedOptions ?? {};
		const rangeSelectableOptions = this.getRangeSelectableOptions();
		const isRangeSelectable = rangeSelectableOptions.some(({ value }) => value === selectedOptionKey);

		if (isShiftClick && isRangeSelectable) {
			const anchorOptionKey = this.getRangeSelectionAnchor(rangeSelectableOptions, selectedOptions);
			const rangeOptionValues = anchorOptionKey !== undefined ? getRangeOptionValues(rangeSelectableOptions, anchorOptionKey, selectedOptionKey) : [];

			if (rangeOptionValues.length > 0) {
				this.optionsSelected.emit(
					buildRangeSelection({
						optionValues: rangeOptionValues,
						replaceableOptionValues: rangeSelectableOptions.map(({ value }) => value),
						selectedOptions,
						maxSelectable: this.maxSelectable
					})
				);
				// The anchor stays put so consecutive shift-clicks grow and shrink the same range
				this.rangeSelectionAnchor = anchorOptionKey;
				return;
			}
		}

		const shouldSelect = selectedOptions[selectedOptionKey] !== true;
		if (shouldSelect && this.maxSelectable !== undefined && getSelectedCount(selectedOptions) >= this.maxSelectable) {
			return;
		}

		const newSelectedOptions = { ...selectedOptions };
		if (shouldSelect) {
			newSelectedOptions[selectedOptionKey] = true;
		} else {
			delete newSelectedOptions[selectedOptionKey];
		}

		this.optionsSelected.emit(newSelectedOptions);
		this.rangeSelectionAnchor = isRangeSelectable ? selectedOptionKey : undefined;
	};

	private getRangeSelectableOptions = (): ISelectOptionWithChildren[] => this.getListedSelectableOptions().filter(({ selectable }) => selectable !== false);

	private getRangeSelectionAnchor = (rangeSelectableOptions: ISelectOptionWithChildren[], selectedOptions: Record<string, boolean>): string | undefined => {
		if (this.rangeSelectionAnchor !== undefined && rangeSelectableOptions.some(({ value }) => value === this.rangeSelectionAnchor)) {
			return this.rangeSelectionAnchor;
		}

		// Without an anchor from this interaction, fall back to the first listed selected option
		return rangeSelectableOptions.find(({ value }) => selectedOptions[value] === true)?.value;
	};

	private resetRangeSelection = (): void => {
		this.rangeSelectionAnchor = undefined;
	};

	private openCreateForm = (initialValue: string = this.searchValue): void => {
		if (this.isCreating) {
			return;
		}

		this.resetRangeSelection();
		this.isCreating = true;
		this.createdOptionValue = initialValue;
		this.submittedOptionValue = undefined;
		this.isCreateValueEdited = false;
		this.isAwaitingCreateState = false;
		this.unlockAsyncSubmit();
		this.pendingFocus = 'create-form';
	};

	private closeCreateForm = (restoreSearchFocus: boolean): void => {
		if (!this.isCreating) {
			return;
		}

		this.isCreating = false;
		this.submittedOptionValue = undefined;
		this.unlockAsyncSubmit();
		this.pendingFocus = restoreSearchFocus ? 'search' : undefined;
	};

	/** Selects the created option, as a synchronous submit does, or without a key only closes the form */
	private completeCreateOption = (optionKey?: string): void => {
		this.resetRangeSelection();

		if (isEmpty(optionKey)) {
			this.closeCreateForm(true);
			return;
		}

		this.optionSelected.emit(optionKey);
		this.closeCreateForm(false);
	};

	/**
	 * The lock releases itself: the component can't count on seeing the consumer's loading flag go on and
	 * off, since a quick failure can batch both into one update.
	 */
	private lockAsyncSubmit = (): void => {
		clearTimeout(this.asyncSubmitLockTimer);
		this.isAsyncSubmitLocked = true;
		this.asyncSubmitLockTimer = setTimeout(this.unlockAsyncSubmit, ASYNC_CREATE_SUBMIT_LOCK_IN_MS);
	};

	private unlockAsyncSubmit = (): void => {
		clearTimeout(this.asyncSubmitLockTimer);
		this.isAsyncSubmitLocked = false;
	};

	// Content added to or removed from an empty state's slot changes what the list shows, with no prop or state of its own
	private onEmptyStateSlotChange = (): void => forceUpdate(this);

	private isCreateFormEvent = (event: Event): boolean => this.createFormRef !== undefined && event.composedPath().includes(this.createFormRef);

	/**
	 * The term of an Enter pressed in this list's own search when it matches no option, so that the add option is
	 * all the list offers for it. Read from the field, not `searchValue`: that only follows the typing once its
	 * consumer re-renders, so an Enter right after the last key would act on the term before it. A highlighted
	 * option the list still shows is left to the shortcuts, which select it; one an earlier search left behind, now
	 * filtered out, is not, and neither is the add option, which `autoHighlightFirst` highlights in an empty list.
	 */
	private getUnmatchedSearchTerm = (event: KeyboardEvent): string | undefined => {
		if (event.key !== 'Enter' || !this.canAddItems || this.isCreating || this.isHighlightListed()) {
			return undefined;
		}

		if (event.repeat || isImeComposition(event) || event.altKey || event.ctrlKey || event.metaKey) {
			return undefined;
		}

		const path = event.composedPath();
		const [origin] = path;
		// Only the search the list renders itself: one slotted into its header or empty state is a consumer's own field
		const isFromSearch = path.some(node => (node as Element).tagName === SEARCH_TAG_NAME && (node as Element).getRootNode() === this.selectRef?.shadowRoot);
		if (!isFromSearch || (origin as Element).tagName !== 'INPUT') {
			return undefined;
		}

		const searchTerm = (origin as HTMLInputElement).value;
		if (isEmpty(searchTerm.trim()) || this.hasSearchResults(searchTerm)) {
			return undefined;
		}

		return searchTerm;
	};

	/** Whether the highlighted option is one of the options the list shows, as a search doesn't clear it */
	private isHighlightListed = (): boolean => this.selectOptions.currentSelectable.some(({ value }) => value === this.highlightedOption && !isAddOption(value));

	/** Whether the list has any option to show for a search, as it filters them for `debouncedSearchValue` */
	private hasSearchResults = (searchTerm: string): boolean => buildSelectOptionsArray({ options: this.getCurrentOptions(true, searchTerm), allOptions: this.options }).length > 0;

	private applyPendingFocus = (): void => {
		const pendingFocus = this.pendingFocus;
		this.pendingFocus = undefined;

		if (pendingFocus === 'create-form') {
			this.focusCreateForm();
		} else if (pendingFocus === 'search') {
			if (this.keyboardTarget?.isConnected) {
				this.keyboardTarget.focus({ preventScroll: true });
			} else {
				this.selectRef?.focusSearch();
			}
		}
	};

	/** Focuses the default create form, or the text field of a slotted one that is already mounted */
	private focusCreateForm = (): void => {
		const formElements = this.createFormSlotRef?.assignedElements?.({ flatten: true }) ?? [];

		for (const element of formElements) {
			const target = element.matches(CREATE_FORM_FOCUS_TARGET_SELECTOR) ? element : element.querySelector(CREATE_FORM_FOCUS_TARGET_SELECTOR);

			if (hasFocusInput(target)) {
				target.focusInput();
				return;
			}
		}
	};

	/**
	 * The default form shows why the latest submit failed, until its value is edited. An error left from an
	 * earlier submit stays hidden until the consumer answers the new one.
	 */
	private getCreateErrorInputConfig = (): Partial<ITextField> => {
		const { status, error } = this.createOptionState ?? {};

		if (status !== ECreateOptionStatus.Error || this.submittedOptionValue === undefined || this.isCreateValueEdited || this.isAwaitingCreateState) {
			return {};
		}

		return isEmpty(error) ? { state: EValidationState.Invalid } : { state: EValidationState.Invalid, helpText: error };
	};

	private renderCreateForm = () => (
		<div key="create-new-option-form" class="create-new-option-form" ref={element => (this.createFormRef = element)}>
			<slot name="create-new-option" ref={element => (this.createFormSlotRef = element as HTMLSlotElement)}>
				<div class="form-container">
					<kv-select-create-option
						value={this.createdOptionValue}
						loading={this.isCreateLoading}
						disabled={this.createOptionConfig?.disabled ?? false}
						size={this.createOptionConfig?.size ?? EComponentSize.Small}
						inputConfig={{ placeholder: this.createInputPlaceholder, ...this.createOptionConfig?.inputConfig, ...this.getCreateErrorInputConfig() }}
						{...getTestIdAttributes(this.testId, 'create-form')}
					/>
				</div>
			</slot>
		</div>
	);

	/** Every option value in `options`, nested options included, whether or not the list currently shows it. */
	private getAllOptionValues = (options: ISelectMultiOptions = {}): string[] =>
		Object.values(options).flatMap(({ value, options: children }) => [value, ...this.getAllOptionValues(children)]);

	private getOptionTestIdAttributes = ({ value, customAttributes }: ISelectOptionWithChildren, ambiguousKeys: ReadonlySet<string>) => {
		// The add option row is part of the list; it gets a role-based id rather than one from its generated value
		if (isAddOption(value)) {
			return getTestIdAttributes(this.testId, 'create-option');
		}

		return getItemTestIdAttributes(this.testId, 'option', value, customAttributes, ambiguousKeys);
	};

	private renderOptions = (): HTMLKvVirtualizedListElement => {
		const items = this.selectOptions.currentFlatten;
		const ambiguousKeys = this.selectOptions.ambiguousTestIdKeys;

		return (
			<kv-virtualized-list
				ref={element => (this.listRef = element)}
				key="options-list"
				itemCount={items.length}
				itemHeight={SELECT_OPTION_HEIGHT_IN_PX}
				getItemKey={index => items[index].value}
				renderItem={index => (
					<kv-select-option
						key={items[index].value}
						{...items[index]}
						{...this.getOptionTestIdAttributes(items[index], ambiguousKeys)}
						onClick={event => this.onOptionClick(event, items[index].value)}
						onPointerDown={this.onOptionPointerDown}
						onMouseDown={this.onOptionPointerDown}
						onItemSelected={this.onRenderedItemSelected}
						style={{
							'--select-option-height': `${SELECT_OPTION_HEIGHT_IN_PX}px`
						}}
						exportparts="icon:select-option-icon"
					/>
				)}
				exportparts="select-option-icon"
			/>
		);
	};

	private get isRangeSelectionEnabled(): boolean {
		return this.rangeSelection !== false;
	}

	/** With a create state, the consumer creates the option and reports how it goes */
	private get isCreateAsync(): boolean {
		return !isNil(this.createOptionState);
	}

	private get isCreateLoading(): boolean {
		return this.isCreating && this.createOptionState?.status === ECreateOptionStatus.Loading;
	}

	private get isSearchable() {
		return this.selectOptions.searchAvailable;
	}

	/** The options the list shows: the consumer's filtered options when given, else the options matching the search term when the list is searchable. */
	private getCurrentOptions(searchAvailable: boolean, searchTerm: string | undefined = this.debouncedSearchValue): ISelectMultiOptions | undefined {
		if (this.filteredOptions !== undefined) {
			return this.filteredOptions;
		}

		// Only filter locally while the search input is actually reachable, otherwise a term left over
		// from before it was hidden would narrow the list with no way for the user to clear it.
		return searchAvailable ? selectHelper.searchDropdownOptions(searchTerm, this.options) : this.options;
	}

	/**
	 * Renders a `kv-select` with the header actions and labels, the empty state for no data or no results, the
	 * option rows, the create form while creating and the shortcuts footer.
	 */
	render() {
		const selectedOptions = this.selectedOptions ?? {};

		const optionsLength = Object.keys(this.selectOptions.totalSelectable).length;
		const currentRowsLength = this.selectOptions.currentFlatten.length;
		const currentResultsLength = this.selectOptions.currentFlatten.filter(({ value }) => !isAddOption(value)).length;
		const selectedOptionsLength = Object.keys(selectedOptions).filter(key => selectedOptions[key]).length;

		const hasOptions = optionsLength > 0;
		const hasCurrentRows = currentRowsLength > 0;
		const hasCurrentResults = currentResultsLength > 0;

		// Only real results count: the add option is still listed below an empty state
		const isNoDataAvailable = !this.isCreating && !hasOptions && !hasCurrentResults;
		const isNoResultsFound = !this.isCreating && hasOptions && !hasCurrentResults;
		const noDataAvailableConfig = this.noDataAvailableConfig ?? DEFAULT_NO_DATA_AVAILABLE_ILLUSTRATION_CONFIG;
		const noResultsFoundConfig = this.noResultsFoundConfig ?? DEFAULT_NO_RESULTS_FOUND_CONFIG;
		// Content of the consumer's own in an empty state's slot takes the place of its illustration and message
		const hasNoDataAvailableContent = isNoDataAvailable && hasSlottedElement(this.el, 'no-data-available');
		const hasNoResultsFoundContent = isNoResultsFound && hasSlottedElement(this.el, 'no-results-found');
		const emptyStateConfig =
			isNoDataAvailable && !hasNoDataAvailableContent ? noDataAvailableConfig : isNoResultsFound && !hasNoResultsFoundContent ? noResultsFoundConfig : undefined;
		const hasNoDataAvailableIllustration = isNoDataAvailable && hasEmptyStateIllustration(noDataAvailableConfig);
		const hasNoResultsFoundIllustration = isNoResultsFound && hasEmptyStateIllustration(noResultsFoundConfig);
		// An empty state without an illustration only shows its header, in the list header
		const emptyStateMessage = emptyStateConfig && !hasEmptyStateIllustration(emptyStateConfig) ? emptyStateConfig.header : undefined;
		const hasEmptyStateMessage = !isEmpty(emptyStateMessage);

		const isSelectionClearable = hasOptions && this.selectionClearable && !hasEmptyStateMessage;
		const isSelectAllAvailable = hasOptions && this.selectionAll && this.maxSelectable === undefined && !hasEmptyStateMessage;
		// Each is enabled while it would change the selection: Clear while it would drop a selected value, Select All while a listed option is unselected
		const isSelectionClearEnabled = hasCurrentResults && selectedOptionsLength > Object.keys(this.getKeptOnClearOptions()).length;
		const isSelectAllEnabled = this.getListedSelectableOptions().some(({ value }) => selectedOptions[value] !== true);

		// Nothing below the header: no rows, no illustration, no content of the consumer's and no create form
		const isListEmpty =
			!this.isCreating && !hasCurrentRows && !hasNoDataAvailableIllustration && !hasNoResultsFoundIllustration && !hasNoDataAvailableContent && !hasNoResultsFoundContent;
		// The shortcuts navigate rows, so there are none to show without them
		const hasShortcutsFooter = this.shortcuts && this.showShortcuts && !this.isCreating && hasCurrentRows;
		const maxSelectableCount = Math.min(this.maxSelectable ?? optionsLength, optionsLength);
		const selectedItemsCountText = `Selected: ${selectedOptionsLength}/${maxSelectableCount}`;

		return (
			<kv-select
				ref={element => (this.selectRef = element)}
				class={{ creating: this.isCreating, empty: isListEmpty }}
				maxHeight={this.maxHeight}
				minHeight={this.minHeight}
				maxWidth={this.maxWidth}
				minWidth={this.minWidth}
				searchable={this.isSearchable}
				searchValue={this.searchValue}
				selectionClearable={isSelectionClearable}
				selectionClearEnabled={isSelectionClearEnabled}
				searchPlaceholder={this.searchPlaceholder}
				clearSelectionLabel={this.clearSelectionLabel}
				selectionAll={isSelectAllAvailable}
				selectionAllEnabled={isSelectAllEnabled}
				selectAllLabel={this.selectAllLabel}
				hasLabelContent={this.counter || hasEmptyStateMessage}
				onSelectAll={this.onSelectAll}
				onClearSelection={this.onClearSelection}
				part="select"
				exportparts="select-option-icon"
				testId={this.testId}
			>
				<slot name="select-header-actions" slot="select-header-actions" />
				{hasEmptyStateMessage && (
					<div class="empty-state-message" slot="select-header-actions" role="status">
						{emptyStateMessage}
					</div>
				)}
				<slot name="select-header-label" slot="select-header-label" />
				{this.counter && (
					<div class="select-header-label" slot="select-header-label">
						<kv-tooltip text={selectedItemsCountText} truncate>
							<div class="selected-items-label">{selectedItemsCountText}</div>
						</kv-tooltip>
					</div>
				)}
				{isNoDataAvailable && (
					<slot key="no-data-available" name="no-data-available" onSlotchange={this.onEmptyStateSlotChange}>
						{hasNoDataAvailableIllustration && (
							<div class="no-data-available">
								<div class="illustration-message">
									<kv-illustration-message {...noDataAvailableConfig} />
								</div>
							</div>
						)}
					</slot>
				)}
				{isNoResultsFound && (
					<slot key="no-results-found" name="no-results-found" onSlotchange={this.onEmptyStateSlotChange}>
						{hasNoResultsFoundIllustration && (
							<div class="no-results-found">
								<div class="illustration-message">
									<kv-illustration-message {...noResultsFoundConfig} />
								</div>
							</div>
						)}
					</slot>
				)}
				{hasCurrentRows && this.renderOptions()}
				{this.isCreating && this.renderCreateForm()}
				{hasShortcutsFooter && (
					<slot name="select-footer" slot="select-footer">
						<kv-select-shortcuts-label rangeSelection={this.isRangeSelectionEnabled}>
							<div class="counter" slot="right-items">
								{!isEmpty(this.debouncedSearchValue) && hasCurrentResults && <span>{pluralize('result', currentResultsLength, true)}</span>}
							</div>
						</kv-select-shortcuts-label>
					</slot>
				)}
				{!this.isCreating && <slot name="select-footer" slot="select-footer" />}
			</kv-select>
		);
	}
}
