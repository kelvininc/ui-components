import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvToaster } from '../toaster';
import { EToasterType } from '../toaster.types';
import { KvActionButtonText } from '../../action-button-text/action-button-text';
import { KvActionButton } from '../../action-button/action-button';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Toaster (unit tests)', () => {
	let page: SpecPage;
	let component: KvToaster;

	it('should name its close button', async () => {
		page = await newSpecPage({
			components: [KvToaster, KvActionButtonText, KvActionButton],
			html: '<kv-toaster type="info" header="Connector saved"></kv-toaster>'
		});
		const control = page.root?.shadowRoot?.querySelector('kv-action-button-text')?.shadowRoot?.querySelector('kv-action-button')?.shadowRoot?.querySelector('[part="button"]');

		expect(control?.getAttribute('aria-label')).toBe('Close');
	});

	describe('when uses default props and error type', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="error"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when toaster is info type', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="info"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('component type should be the type info', () => {
			expect(component.type).toBe(EToasterType.Info);
		});
	});

	describe('when toaster is error type', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="error"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('component type should be the type error', () => {
			expect(component.type).toBe(EToasterType.Error);
		});
	});

	describe('when toaster is success type', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="success"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('component type should be the type success', () => {
			expect(component.type).toBe(EToasterType.Success);
		});
	});

	describe('when toaster is warning type', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="warning"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('component type should be the type warning', () => {
			expect(component.type).toBe(EToasterType.Warning);
		});
	});

	describe('when has a header and a description message', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" description="Secondary Message" type="warning"></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('header message must be Main Message', () => {
			expect(component.header).toBe('Main Message');
		});

		it('description should be Secondary Message', () => {
			expect(component.description).toBe('Secondary Message');
		});
	});

	describe('when a ttl is defined (ttl > 0)', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" description="Secondary Message" type="warning" ttl=200></kv-toaster>'
			});
			component = page.rootInstance;
		});

		it('ttl must be 200', () => {
			expect(component.ttl).toBe(200);
		});
	});
});

describe('Toaster (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster header="Main Message" type="info"></kv-toaster>'
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster data-test-id="toaster" header="Main Message" type="info"></kv-toaster>'
			});
		});

		it('should derive the message and close ids', () => {
			expect(getTestIds(page.root)).toEqual(['toaster-message', 'toaster-close']);
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'toaster-message').classList.contains('main-message')).toBe(true);
			expect(queryTestId(page.root, 'toaster-close').tagName).toBe('KV-ACTION-BUTTON-TEXT');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-message', 'other-close']);
			});
		});
	});

	describe('when the host has a test id and is not closable', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToaster],
				html: '<kv-toaster data-test-id="toaster" header="Main Message" type="info" closable="false"></kv-toaster>'
			});
		});

		it('should only derive the message id', () => {
			expect(getTestIds(page.root)).toEqual(['toaster-message']);
		});
	});
});
