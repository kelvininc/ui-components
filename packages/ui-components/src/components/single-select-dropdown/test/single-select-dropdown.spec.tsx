import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';
import { KvSingleSelectDropdown } from '../single-select-dropdown';
import { KvDropdown } from '../../dropdown/dropdown';
import { KvDropdownBase } from '../../dropdown-base/dropdown-base';
import { KvPortal } from '../../portal/portal';
import { KvTextField } from '../../text-field/text-field';
import { KvSelectMultiOptions } from '../../select-multi-options/select-multi-options';
import { KvSelect } from '../../select/select';
import { KvSearch } from '../../search/search';
import { KvVirtualizedList } from '../../virtualized-list/virtualized-list';
import { KvSelectOption } from '../../select-option/select-option';
import { ISelectSingleOptions } from '../single-select-dropdown.types';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';
import { stubResizeObserver } from '../../../utils/testing/resize-observer';

const COMPONENTS = [KvSingleSelectDropdown, KvDropdown, KvDropdownBase, KvPortal, KvTextField, KvSelectMultiOptions, KvSelect, KvSearch, KvVirtualizedList, KvSelectOption];

const OPTIONS: ISelectSingleOptions = {
	pump: { label: 'Main Pump', value: 'Pump A' },
	valve: { label: 'Control Valve', value: 'valve' },
	sensor: { label: 'Pressure Sensor', value: 'sensor', customAttributes: { 'data-test-id': 'explicit-sensor' } }
};

describe('Single Select Dropdown (test ids)', () => {
	let page: SpecPage;

	beforeAll(stubResizeObserver);

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-single-select-dropdown label="Asset" options={OPTIONS} isOpen searchable minSearchOptions={0} selectionClearable />
			});
		});

		it('should only keep the explicit custom attribute test id', () => {
			expect(getTestIds(page.body)).toEqual(['explicit-sensor']);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => (
					<kv-single-select-dropdown
						data-test-id="asset"
						label="Asset"
						options={OPTIONS}
						isOpen
						searchable
						minSearchOptions={0}
						selectionClearable
						selectedOption="valve"
					/>
				)
			});
		});

		it('should derive the trigger ids from its own host id', () => {
			expect(queryTestId(page.root, 'asset-label').tagName).toBe('KV-FORM-LABEL');
			expect(queryTestId(page.root, 'asset-input').tagName).toBe('INPUT');
			expect(queryTestId(page.root, 'asset-action').tagName).toBe('KV-ICON');
		});

		it('should derive the list id on the content moved into the portal', () => {
			const list = queryTestId(page.body, 'asset-list');

			expect(list.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(list)).toBe(false);
		});

		it('should derive the search, clear and option ids inside the portal list', () => {
			const list = queryTestId(page.body, 'asset-list');

			expect(queryTestId(list, 'asset-search').tagName).toBe('KV-SEARCH');
			expect(queryTestId(list, 'asset-search-input').tagName).toBe('INPUT');
			expect(queryTestId(list, 'asset-clear').tagName).toBe('KV-ACTION-BUTTON-TEXT');
			expect(queryTestId(list, 'asset-option-pump-a').getAttribute('value')).toBe('Pump A');
			expect(queryTestId(list, 'asset-option-valve').getAttribute('value')).toBe('valve');
		});

		it('should keep an explicit custom attribute test id instead of deriving one', () => {
			const testIds = getTestIds(page.body);

			expect(testIds).toContain('explicit-sensor');
			expect(testIds).not.toContain('asset-option-sensor');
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

			it('should update every derived id, in the portal too', () => {
				const testIds = getTestIds(page.body);

				expect(testIds).toEqual(expect.arrayContaining(['other-input', 'other-list', 'other-search-input', 'other-option-valve', 'explicit-sensor']));
				expect(testIds.filter(testId => testId.startsWith('asset'))).toEqual([]);
			});
		});
	});
});
