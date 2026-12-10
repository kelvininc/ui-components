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

		it('should render the rows again when the render callback changes', async () => {
			page.root.renderItem = (index: number) => <span>{`Row ${index}`}</span>;
			await page.waitForChanges();

			expect(Array.from(page.root.shadowRoot.querySelectorAll('.item'), item => item.textContent)).toEqual(['Row 0', 'Row 1', 'Row 2']);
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

	describe('when the collection changes with the same render callback', () => {
		const keys = ['pump', 'valve'];
		/** Renders a row's key; the same function for the whole test, so only the collection changes. */
		const renderItem = (index: number) => <span>{keys[index]}</span>;
		/** Reads the key of a row from the mutable `keys` list. */
		const getItemKey = (index: number) => keys[index];

		beforeEach(async () => {
			keys.splice(0, keys.length, 'pump', 'valve');
			page = await newSpecPage({
				components: [KvVirtualizedList],
				template: () => (
					<kv-virtualized-list data-test-id="list" itemCount={keys.length} itemHeight={32} getItemKey={getItemKey} renderItem={renderItem}></kv-virtualized-list>
				)
			});
		});

		it('should drop the ids of rows whose key becomes ambiguous, and restore them when it no longer is', async () => {
			keys.push('Pump');
			page.root.itemCount = keys.length;
			await page.waitForChanges();

			expect(getTestIds(page.root)).toEqual(['list-item-valve']);

			keys.pop();
			page.root.itemCount = keys.length;
			await page.waitForChanges();

			expect(getTestIds(page.root)).toEqual(['list-item-pump', 'list-item-valve']);
		});

		it('should drop the ids of rows whose key becomes ambiguous when the same number of items arrives with a new render callback', async () => {
			keys.splice(0, keys.length, 'pump', 'Pump');
			page.root.renderItem = (index: number) => <span>{keys[index]}</span>;
			await page.waitForChanges();

			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when a long list refreshes its viewport', () => {
		const ITEM_COUNT = 1000;

		it('should not read every key again', async () => {
			const getItemKey = jest.fn((index: number) => `item-${index}`);
			page = await newSpecPage({
				components: [KvVirtualizedList],
				template: () => (
					<kv-virtualized-list
						data-test-id="list"
						itemCount={ITEM_COUNT}
						itemHeight={32}
						getItemKey={getItemKey}
						renderItem={index => <span>{index}</span>}
					></kv-virtualized-list>
				)
			});
			getItemKey.mockClear();

			// The refresh that scroll and resize run
			(page.rootInstance as unknown as { updateVisibleElements: () => void }).updateVisibleElements();
			await page.waitForChanges();

			expect(getItemKey.mock.calls.length).toBeGreaterThan(0);
			expect(getItemKey.mock.calls.length).toBeLessThan(ITEM_COUNT);
		});
	});
});
