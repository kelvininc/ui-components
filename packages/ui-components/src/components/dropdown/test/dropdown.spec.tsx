import { h } from '@stencil/core';
import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvDropdown } from '../dropdown';
import { KvDropdownBase } from '../../dropdown-base/dropdown-base';
import { KvPortal } from '../../portal/portal';
import { KvTextField } from '../../text-field/text-field';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('KvDropdown positioning overrides', () => {
	it('should retain sizing and collision handling when only placement is overridden', async () => {
		const page = await newSpecPage({
			components: [KvDropdown],
			template: () => <kv-dropdown options={{ placement: 'top-start' }} />
		});
		const options = page.root.querySelector('kv-dropdown-base').options;
		expect(options.placement).toBe('top-start');
		expect(options.middleware.map(middleware => middleware && middleware.name)).toEqual(['offset', 'flip', 'size']);
	});

	it('should preserve an explicit middleware override when the consumer supplies one', async () => {
		const page = await newSpecPage({
			components: [KvDropdown],
			template: () => <kv-dropdown options={{ placement: 'top-start', middleware: [] }} />
		});
		const options = page.root.querySelector('kv-dropdown-base').options;
		expect(options.placement).toBe('top-start');
		expect(options.middleware).toEqual([]);
	});
});

const COMPONENTS = [KvDropdown, KvDropdownBase, KvPortal, KvTextField];
/** Markup of an open dropdown, with extra host attributes such as a test id. */
const HTML = (attributes = '') => `<kv-dropdown ${attributes} is-open><div>List content</div></kv-dropdown>`;

describe('Dropdown (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: COMPONENTS, html: HTML() });
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: COMPONENTS, html: HTML('data-test-id="dropdown"') });
		});

		it('should forward its test id to the trigger text field', () => {
			expect(queryTestId(page.root, 'dropdown-input').tagName).toBe('INPUT');
			expect(queryTestId(page.root, 'dropdown-action').tagName).toBe('KV-ICON');
			expect(page.root.querySelector('kv-text-field').hasAttribute('data-test-id')).toBe(false);
		});

		it('should derive the list id on the content moved into the portal', () => {
			const list = queryTestId(page.body, 'dropdown-list');

			expect(list.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(list)).toBe(false);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.body).sort()).toEqual(['other', 'other-action', 'other-input', 'other-list']);
			});
		});
	});
});
