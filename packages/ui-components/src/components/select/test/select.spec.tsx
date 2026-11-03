import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvSelect } from '../select';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

/** Markup of a searchable select with select all and clear selection, with extra host attributes such as a test id. */
const HTML = (attributes = '') =>
	`<kv-select ${attributes} searchable selection-all selection-clearable select-all-label="All" clear-selection-label="Clear"><div>options</div></kv-select>`;

describe('Select (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvSelect], html: HTML() });
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvSelect], html: HTML('data-test-id="select"') });
		});

		it('should derive the ids of the search, select all and clear selection', () => {
			expect(getTestIds(page.root)).toEqual(['select-search', 'select-select-all', 'select-clear']);
			expect(queryTestId(page.root, 'select-select-all').getAttribute('text')).toBe('All');
			expect(queryTestId(page.root, 'select-clear').getAttribute('text')).toBe('Clear');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-search', 'other-select-all', 'other-clear']);
			});
		});
	});
});
