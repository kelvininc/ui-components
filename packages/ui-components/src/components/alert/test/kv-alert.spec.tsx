import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvAlert } from '../alert';
import { KvActionButtonText } from '../../action-button-text/action-button-text';
import { KvActionButton } from '../../action-button/action-button';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Alert (unit tests', () => {
	let page: SpecPage;

	describe('when using required props and defaults', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert type="info" label="Main Message" />'
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when using required props and description', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert type="info" label="Main Message" description="Secondary Message" />'
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when using required props and showIcon `false`', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert type="info" label="Main Message" show-icon="false" />'
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when closable is true', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert type="info" label="Main Message" closable />'
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should render the close button', () => {
			const closeButton = page.root.shadowRoot.querySelector('.close-button');
			expect(closeButton).not.toBeNull();
		});

		it('should emit clickCloseButton when close button is clicked', async () => {
			const spy = jest.fn();
			page.root.addEventListener('clickCloseButton', spy);

			const closeButton = page.root.shadowRoot.querySelector<HTMLElement>('.close-button');
			closeButton.click();
			await page.waitForChanges();

			expect(spy).toHaveBeenCalledTimes(1);
		});

		it('should name the icon-only close button', async () => {
			page = await newSpecPage({
				components: [KvAlert, KvActionButtonText, KvActionButton],
				html: '<kv-alert type="info" label="Main Message" closable />'
			});
			const closeButton = page.root.shadowRoot.querySelector('.close-button');
			const button = closeButton.shadowRoot.querySelector('kv-action-button').shadowRoot.querySelector('[part="button"]');

			expect(button.getAttribute('role')).toBe('button');
			expect(button.getAttribute('aria-label')).toBe('Close');
		});
	});
});

describe('Alert (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert type="info" label="Main Message" description="Secondary Message" closable />'
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert data-test-id="alert" type="info" label="Main Message" description="Secondary Message" closable />'
			});
		});

		it('should derive the title, description and close ids', () => {
			expect(getTestIds(page.root)).toEqual(['alert-title', 'alert-description', 'alert-close']);
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'alert-title').classList.contains('title')).toBe(true);
			expect(queryTestId(page.root, 'alert-description').classList.contains('description')).toBe(true);

			const close = queryTestId(page.root, 'alert-close');
			expect(close.tagName).toBe('KV-ACTION-BUTTON-TEXT');
			expect(close.classList.contains('close-button')).toBe(true);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-title', 'other-description', 'other-close']);
			});
		});
	});

	describe('when the host has a test id and no description nor close button', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAlert],
				html: '<kv-alert data-test-id="alert" type="info" label="Main Message" />'
			});
		});

		it('should only derive the title id', () => {
			expect(getTestIds(page.root)).toEqual(['alert-title']);
		});
	});
});
