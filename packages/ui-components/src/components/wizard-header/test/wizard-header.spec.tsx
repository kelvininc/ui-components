import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvWizardHeader } from '../wizard-header';
import { getTestIds } from '../../../utils/testing/test-ids';

describe('WizardHeader (unit tests)', () => {
	let page: SpecPage;
	let comp: KvWizardHeader;

	describe('when rendering with defaults', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvWizardHeader],
				html: `<kv-wizard-header label="Step 1" description="Choose an application" />`
			});
			comp = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should have the correct label assigned', () => {
			expect(comp.label).toEqual('Step 1');
		});

		it('should have the correct description assigned', () => {
			expect(comp.description).toEqual('Choose an application');
		});
	});
});

describe('WizardHeader (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvWizardHeader],
				html: `<kv-wizard-header label="Step 1" description="Choose an application" tip="A tip" />`
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvWizardHeader],
				html: `<kv-wizard-header data-test-id="header" label="Step 1" description="Choose an application" tip="A tip" />`
			});
		});

		it('should derive the ids of the title, description and tip', () => {
			expect(getTestIds(page.root)).toEqual(['header-title', 'header-description', 'header-tip']);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-title', 'other-description', 'other-tip']);
			});
		});
	});
});
