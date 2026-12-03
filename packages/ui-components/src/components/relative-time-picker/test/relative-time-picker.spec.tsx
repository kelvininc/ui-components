import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvRelativeTimePicker } from '../relative-time-picker';
import { h } from '@stencil/core';
import { MOCK_RELATIVE_TIME_OPTIONS_GROUPS } from './relative-time-picker.mock';
import { CUSTOMIZE_INTERVAL_LABEL } from '../relative-time-picker.config';
import { CUSTOM_TIME_RANGE_KEY } from '../../../utils/relative-time';
import { KvTimePickerSelectOption } from '../../time-picker-select-option/time-picker-select-option';
import { KvSelectOption } from '../../select-option/select-option';
import { KvInputWrapper } from '../../input-wrapper/input-wrapper';
import { KvSingleSelectDropdown } from '../../single-select-dropdown/single-select-dropdown';
import { KvDropdown } from '../../dropdown/dropdown';
import { KvDropdownBase } from '../../dropdown-base/dropdown-base';
import { KvPortal } from '../../portal/portal';
import { KvTextField } from '../../text-field/text-field';
import { KvSelectMultiOptions } from '../../select-multi-options/select-multi-options';
import { KvSelect } from '../../select/select';
import { KvSearch } from '../../search/search';
import { KvVirtualizedList } from '../../virtualized-list/virtualized-list';
import { IRelativeTimePickerOption } from '../relative-time-picker.types';
import { DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS } from '../../../utils/relative-time';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';
import { stubResizeObserver } from '../../../utils/testing/resize-observer';

const getCustomIntervalOption = (page: SpecPage): Element => page.root.shadowRoot.querySelector(`kv-select-option[value="${CUSTOM_TIME_RANGE_KEY}"]`);

describe('KvRelativeTimePicker (unit tests)', () => {
	let page: SpecPage;
	let component: KvRelativeTimePicker;

	describe('when the component loads with empty props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRelativeTimePicker],
				template: () => <kv-relative-time-picker options={MOCK_RELATIVE_TIME_OPTIONS_GROUPS} />
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should display customize interval option', () => {
			expect(component.customIntervalOptionEnabled).toEqual(true);
		});

		it('should label the customize interval option with the default label', () => {
			expect(getCustomIntervalOption(page).getAttribute('label')).toEqual(CUSTOMIZE_INTERVAL_LABEL);
		});

		it('should display timezone select component', () => {
			expect(component.timezoneSelectionEnabled).toEqual(true);
		});
	});

	describe('when the component loads with both customize interval and timezone components hidden', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRelativeTimePicker],
				template: () => <kv-relative-time-picker options={MOCK_RELATIVE_TIME_OPTIONS_GROUPS} customIntervalOptionEnabled={false} timezoneSelectionEnabled={false} />
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should display customize interval option', () => {
			expect(component.customIntervalOptionEnabled).toEqual(false);
		});

		it('should display timezone select component', () => {
			expect(component.timezoneSelectionEnabled).toEqual(false);
		});
	});

	describe('when a customize interval option label is provided', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRelativeTimePicker],
				template: () => <kv-relative-time-picker options={MOCK_RELATIVE_TIME_OPTIONS_GROUPS} customIntervalOptionLabel="Custom date" />
			});
		});

		it('should label the customize interval option with it', () => {
			expect(getCustomIntervalOption(page).getAttribute('label')).toEqual('Custom date');
		});

		it('should fall back to the default label when it is cleared', async () => {
			page.root.customIntervalOptionLabel = undefined;
			await page.waitForChanges();

			expect(getCustomIntervalOption(page).getAttribute('label')).toEqual(CUSTOMIZE_INTERVAL_LABEL);
		});
	});
});

describe('KvRelativeTimePicker (test ids)', () => {
	const COMPONENTS = [
		KvRelativeTimePicker,
		KvTimePickerSelectOption,
		KvSelectOption,
		KvInputWrapper,
		KvSingleSelectDropdown,
		KvDropdown,
		KvDropdownBase,
		KvPortal,
		KvTextField,
		KvSelectMultiOptions,
		KvSelect,
		KvSearch,
		KvVirtualizedList
	];
	const LAST_24_HOURS = DEFAULT_RELATIVE_TIME_OPTIONS_GROUPS.flat().find(({ value }) => value === 'last-24-h');
	const OPTIONS: IRelativeTimePickerOption[][] = [...MOCK_RELATIVE_TIME_OPTIONS_GROUPS, [LAST_24_HOURS]];
	let page: SpecPage;

	beforeAll(stubResizeObserver);

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-relative-time-picker options={OPTIONS} selectedTimezone="UTC" timezoneContentVisible />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-relative-time-picker data-test-id="relative" options={OPTIONS} selectedTimezone="UTC" timezoneContentVisible />
			});
		});

		it('should derive one option id per relative option, keyed by its value', () => {
			expect(getTestIds(page.root).filter(testId => testId.startsWith('relative-option-'))).toEqual(['relative-option-all-time', 'relative-option-last-24-h']);
			expect(queryTestId(page.root, 'relative-option-last-24-h').tagName).toBe('KV-TIME-PICKER-SELECT-OPTION');
			expect(queryTestId(page.root, 'relative-option-last-24-h').getAttribute('value')).toBe('last-24-h');
		});

		it('should derive the custom interval and timezone ids', () => {
			expect(queryTestId(page.root, 'relative-custom-interval').tagName).toBe('KV-SELECT-OPTION');
			expect(queryTestId(page.root, 'relative-timezone').tagName).toBe('KV-INPUT-WRAPPER');
			expect(queryTestId(page.root, 'relative-timezone-dropdown').tagName).toBe('KV-SINGLE-SELECT-DROPDOWN');
		});

		it('should chain the timezone dropdown ids', () => {
			expect(queryTestId(page.root, 'relative-timezone-dropdown-input').tagName).toBe('INPUT');
		});

		it('should chain the timezone dropdown list ids on the content moved into the portal', () => {
			const list = queryTestId(page.body, 'relative-timezone-dropdown-list');

			expect(list.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(list)).toBe(false);
			expect(queryTestId(list, 'relative-timezone-dropdown-option-america-adak').getAttribute('value')).toBe('America/Adak');
		});

		it('should never repeat a test id', () => {
			const testIds = getTestIds(page.body);

			expect(new Set(testIds).size).toBe(testIds.length);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update every derived id', () => {
				const testIds = getTestIds(page.body);

				expect(testIds).toEqual(
					expect.arrayContaining([
						'other-option-all-time',
						'other-option-last-24-h',
						'other-custom-interval',
						'other-timezone',
						'other-timezone-dropdown',
						'other-timezone-dropdown-input'
					])
				);
				expect(testIds.filter(testId => testId.startsWith('relative'))).toEqual([]);
			});
		});
	});
});
