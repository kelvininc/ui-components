import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvRange } from '../range';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Range (unit tests)', () => {
	let page: SpecPage;
	let component: KvRange;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: `<kv-range></kv-range>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when user defines props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: `<kv-range min=0 max=100 step=10 value=0></kv-range>`
			});
			component = page.rootInstance;
		});

		it('component min value should match the given value', () => {
			expect(component.min).toBe(0);
		});

		it('component max value should match the given value', () => {
			expect(component.max).toBe(100);
		});

		it('component step value should match the given value', () => {
			expect(component.step).toBe(10);
		});

		it('component value prop value should match the given value', () => {
			expect(component.value).toBe(0);
		});
	});

	describe('when user defines only min and max', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: `<kv-range min=0 max=100></kv-range>`
			});
			component = page.rootInstance;
		});

		it('component min value should match the given value', () => {
			expect(component.min).toBe(0);
		});

		it('component max value should match the given value', () => {
			expect(component.max).toBe(100);
		});

		it('component step value should match the given value', () => {
			expect(component.step).toBe(1);
		});

		it('component value prop value should match the given value', () => {
			expect(component.value).toBe(0);
		});
	});
});

describe('Range (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: '<kv-range min="0" max="100" value="50"></kv-range>'
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: '<kv-range data-test-id="range" min="0" max="100" value="50"></kv-range>'
			});
		});

		it('should derive the ids of its parts', () => {
			expect(getTestIds(page.root)).toEqual(['range-input', 'range-value', 'range-min', 'range-max']);
		});

		it('should place the ids on the right elements', () => {
			const input = queryTestId(page.root, 'range-input');

			expect(input.tagName).toBe('INPUT');
			expect(input.getAttribute('type')).toBe('range');
			expect(queryTestId(page.root, 'range-value').id).toBe('select-value');
			expect(queryTestId(page.root, 'range-min').textContent).toBe('0');
			expect(queryTestId(page.root, 'range-max').textContent).toBe('100');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-input', 'other-value', 'other-min', 'other-max']);
			});
		});
	});

	describe('when the host has a test id and hides the labels', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRange],
				html: '<kv-range data-test-id="range" min="0" max="100" value="50" hide-label hide-min-max-label></kv-range>'
			});
		});

		it('should only derive the input id', () => {
			expect(getTestIds(page.root)).toEqual(['range-input']);
		});
	});
});
