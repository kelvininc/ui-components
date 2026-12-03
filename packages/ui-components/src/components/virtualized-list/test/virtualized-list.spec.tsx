import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';
import { KvVirtualizedList } from '../virtualized-list';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';
import { stubResizeObserver } from '../../../utils/testing/resize-observer';

const ITEMS = ['Option A', 'Option B', 'Option C'];

describe('Virtualized List (test ids)', () => {
	let page: SpecPage;

	beforeAll(stubResizeObserver);

	/** A virtualized list of keyed rows, with an optional host test id. */
	const template = (testId?: string) => () => (
		<kv-virtualized-list
			data-test-id={testId}
			itemCount={ITEMS.length}
			itemHeight={32}
			getItemKey={index => ITEMS[index]}
			renderItem={index => <span>{ITEMS[index]}</span>}
		></kv-virtualized-list>
	);

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvVirtualizedList], template: template() });
		});

		it('should render the items', () => {
			expect(page.root.shadowRoot.querySelectorAll('.item')).toHaveLength(ITEMS.length);
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvVirtualizedList], template: template('list') });
		});

		it('should derive an id for each item by its key', () => {
			expect(getTestIds(page.root)).toEqual(['list-item-option-a', 'list-item-option-b', 'list-item-option-c']);
		});

		it('should place the ids on the item wrappers', () => {
			const item = queryTestId(page.root, 'list-item-option-b');

			expect(item.classList.contains('item')).toBe(true);
			expect(item.textContent).toBe('Option B');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the item ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-item-option-a', 'other-item-option-b', 'other-item-option-c']);
			});
		});
	});
});
