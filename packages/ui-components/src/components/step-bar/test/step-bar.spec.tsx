import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';
import { STEPS_ERROR_MOCK, STEPS_SUCCESS_MOCK } from './step-bar.mock';
import { KvStepBar } from '../step-bar';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('KvStepBar (unit tests)', () => {
	let page: SpecPage;

	describe('when rendering with required props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvStepBar],
				template: () => <kv-step-bar steps={STEPS_SUCCESS_MOCK} currentStep={1} progressPercentage={50}></kv-step-bar>
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when rendering with required props and `hasError` true', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvStepBar],
				template: () => <kv-step-bar steps={STEPS_ERROR_MOCK} currentStep={1} progressPercentage={50}></kv-step-bar>
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('KvStepBar (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvStepBar],
				template: () => <kv-step-bar steps={STEPS_SUCCESS_MOCK} currentStep={1} progressPercentage={50} />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvStepBar],
				template: () => <kv-step-bar data-test-id="steps" steps={STEPS_SUCCESS_MOCK} currentStep={1} progressPercentage={50} />
			});
		});

		it('should derive the step counter id and one id per step, by 0-based index', () => {
			expect(getTestIds(page.root)).toEqual(['steps-step-counter', ...STEPS_SUCCESS_MOCK.map((_, index) => `steps-step-${index}`)]);
		});

		it('should put the step ids on the step indicators', () => {
			expect(queryTestId(page.root, 'steps-step-0').tagName).toBe('KV-STEP-INDICATOR');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)[0]).toBe('other-step-counter');
				expect(queryTestId(page.root, 'other-step-0')).toBeDefined();
			});
		});
	});
});
