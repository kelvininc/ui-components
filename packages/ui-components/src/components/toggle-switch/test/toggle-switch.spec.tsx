import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { cloneDeep } from 'lodash-es';
import { KvToggleSwitch } from '../toggle-switch';
import { TOGGLE_BUTTON_ITEMS } from './toggle-switch.mock';
import { h } from '@stencil/core';
import { KvToggleButton } from '../../toggle-button/toggle-button';
import { IToggleSwitchOption } from '../toggle-switch.types';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Toggle Switch (unit tests)', () => {
	let page: SpecPage;
	let component: KvToggleSwitch;

	const toggleOptionsMock = cloneDeep(TOGGLE_BUTTON_ITEMS);

	describe('when rendering with default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleSwitch],
				template: () => <kv-toggle-switch options={toggleOptionsMock}></kv-toggle-switch>
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the correct component tabs', () => {
			expect(component.options).toEqual([
				{
					value: 'opt1',
					label: 'Option 1'
				},
				{
					value: 'opt2',
					label: 'Option 2'
				},
				{
					value: 'opt3',
					label: 'Option 3'
				},
				{
					value: 'opt4',
					label: 'Option 4'
				}
			]);
		});
	});
});

describe('Toggle Switch (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleSwitch, KvToggleButton],
				template: () => <kv-toggle-switch options={TOGGLE_BUTTON_ITEMS} />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleSwitch, KvToggleButton],
				template: () => <kv-toggle-switch data-test-id="mode" options={TOGGLE_BUTTON_ITEMS} />
			});
		});

		it('should derive an id for each toggle button host', () => {
			expect(getTestIds(page.root)).toEqual(['mode-option-opt1', 'mode-option-opt2', 'mode-option-opt3', 'mode-option-opt4']);
			expect(queryTestId(page.root, 'mode-option-opt1').tagName).toBe('KV-TOGGLE-BUTTON');
			expect(queryTestId(page.root, 'mode-option-opt3').getAttribute('value')).toBe('opt3');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-option-opt1', 'other-option-opt2', 'other-option-opt3', 'other-option-opt4']);
			});
		});
	});

	describe('when an option has an explicit test id in its custom attributes', () => {
		const options: IToggleSwitchOption[] = [
			{ value: 'opt1', label: 'Option 1', customAttributes: { 'data-test-id': 'explicit' } },
			{ value: 'opt2', label: 'Option 2' }
		];

		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleSwitch, KvToggleButton],
				template: () => <kv-toggle-switch data-test-id="mode" options={options} />
			});
		});

		it('should keep the explicit id and not derive one for that option', () => {
			const [explicitButton, derivedButton] = Array.from(page.root.shadowRoot.querySelectorAll('kv-toggle-button'));

			expect(getTestIds(page.root)).toEqual(['explicit', 'mode-option-opt2']);
			expect(explicitButton.hasAttribute('data-test-id')).toBe(false);
			expect(queryTestId(page.root, 'explicit').classList.contains('toggle-button')).toBe(true);
			expect(derivedButton.getAttribute('data-test-id')).toBe('mode-option-opt2');
		});
	});
});
