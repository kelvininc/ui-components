import { SpecPage } from '@stencil/core/internal';
import { KvSwitchButton } from '../switch-button';
import { newSpecPage } from '@stencil/core/testing';
import { EComponentSize } from '../../../utils/types';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Switch Button (unit tests)', () => {
	let page: SpecPage;
	let component: KvSwitchButton;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvSwitchButton],
				html: `<kv-switch-button accessible-label="Enable telemetry"></kv-switch-button>`
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should initialize `checked` with false', () => {
			expect(component.checked).toBe(false);
		});

		it('should initialize `disabled` with false', () => {
			expect(component.disabled).toBe(false);
		});

		it('should initialize `size` with large', () => {
			expect(component.size).toBe(EComponentSize.Large);
		});
	});
});

describe('Switch Button (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvSwitchButton],
				html: `<kv-switch-button></kv-switch-button>`
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvSwitchButton],
				html: `<kv-switch-button data-test-id="switch"></kv-switch-button>`
			});
		});

		it('should derive the input id on the switch button', () => {
			expect(getTestIds(page.root)).toEqual(['switch-input']);
			expect(queryTestId(page.root, 'switch-input').classList.contains('switch-button')).toBe(true);
			expect(queryTestId(page.root, 'switch-input').getAttribute('part')).toBe('button');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-input']);
			});
		});
	});
});
