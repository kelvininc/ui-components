import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvWizardFooter } from '../wizard-footer';
import { h } from '@stencil/core';
import { ERROR_STEPS, SUCCESS_STEPS } from './wizard-footer.mock';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';
import { KvStepBar } from '../../step-bar/step-bar';

describe('Wizard Footer (unit tests)', () => {
	let page: SpecPage;

	describe('when using required props', () => {
		describe('and steps dont have errors', () => {
			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvWizardFooter],
					template: () => <kv-wizard-footer steps={SUCCESS_STEPS} currentStep={1} progressPercentage={50} />
				});
			});

			it('should match the snapshot', () => {
				expect(page.root).toMatchSnapshot();
			});
		});

		describe('and steps have errors', () => {
			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvWizardFooter],
					template: () => <kv-wizard-footer steps={ERROR_STEPS} currentStep={1} progressPercentage={50} hasError />
				});
			});

			it('should match the snapshot', () => {
				expect(page.root).toMatchSnapshot();
			});
		});
	});
});

describe('Wizard Footer (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvWizardFooter, KvStepBar],
				template: () => <kv-wizard-footer steps={SUCCESS_STEPS} currentStep={1} progressPercentage={50} showCancelBtn showPrevBtn showNextBtn showCompleteBtn />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvWizardFooter, KvStepBar],
				template: () => (
					<kv-wizard-footer data-test-id="footer" steps={SUCCESS_STEPS} currentStep={1} progressPercentage={50} showCancelBtn showPrevBtn showNextBtn showCompleteBtn />
				)
			});
		});

		it('should derive an id for each button', () => {
			expect(queryTestId(page.root, 'footer-cancel').getAttribute('text')).toBe('Cancel');
			expect(queryTestId(page.root, 'footer-previous').getAttribute('text')).toBe('Previous');
			expect(queryTestId(page.root, 'footer-next').getAttribute('text')).toBe('Next');
			expect(queryTestId(page.root, 'footer-complete').getAttribute('text')).toBe('Submit');
		});

		it('should forward its test id to the step bar, without duplicating its own id', () => {
			const stepBar = page.root.shadowRoot.querySelector('kv-step-bar');

			expect(stepBar.hasAttribute('data-test-id')).toBe(false);
			expect(queryTestId(page.root, 'footer-step-counter')).toBeDefined();
			expect(queryTestId(page.root, 'footer-step-2').tagName).toBe('KV-STEP-INDICATOR');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root).sort()).toEqual(
					['other-cancel', 'other-complete', 'other-next', 'other-previous', 'other-step-counter', 'other-step-0', 'other-step-1', 'other-step-2'].sort()
				);
			});
		});
	});
});
