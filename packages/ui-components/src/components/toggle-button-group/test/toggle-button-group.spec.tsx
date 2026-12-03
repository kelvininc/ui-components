import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { cloneDeep } from 'lodash-es';
import { KvToggleButtonGroup } from '../toggle-button-group';
import { KvToggleButton } from '../../toggle-button/toggle-button';
import { KvRadio } from '../../radio/radio';
import { ERadioControlType } from '../../radio/radio.types';
import { IToggleButton } from '../../toggle-button/toggle-button.types';
import { TOGGLE_BUTTON_ITEMS } from './toggle-button-group.mock';
import { h } from '@stencil/core';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('toggle group Tab policy', () => {
	it.each([
		{ type: 'radio', role: 'radiogroup', stops: [true, false, true] },
		{ type: 'checkbox', role: null, stops: [false, false, false] },
		{ type: undefined, role: 'radiogroup', stops: [true, false, true] }
	])('uses the $type control pattern', async ({ type, role, stops }) => {
		const buttons = ['telemetry', 'alarms', 'commands'].map(value => ({ value, label: value }));
		const page = await newSpecPage({
			components: [KvToggleButtonGroup, KvToggleButton],
			template: () => <kv-toggle-button-group buttons={buttons} withRadio selectedButtons={{ alarms: true }} />
		});
		page.root.radioControlType = type;
		await page.waitForChanges();
		expect(page.root.getAttribute('role')).toBe(role);
		expect(Array.from(page.root.shadowRoot.querySelectorAll('kv-toggle-button')).map(button => button.skipTabStop)).toEqual(stops);
	});

	it.each([
		{ name: 'the group', props: { radioButtons: { alarms: true } }, buttons: ['telemetry', 'alarms', 'commands'].map(value => ({ value, label: value })) },
		{
			name: 'a button',
			props: {},
			buttons: [
				{ value: 'telemetry', label: 'telemetry' },
				{ value: 'alarms', label: 'alarms', withRadio: true },
				{ value: 'commands', label: 'commands' }
			]
		}
	])('is no radio group when $name puts radios on only some buttons', async ({ props, buttons }) => {
		const page = await newSpecPage({
			components: [KvToggleButtonGroup, KvToggleButton],
			template: () => <kv-toggle-button-group buttons={buttons} {...props} selectedButtons={{ alarms: true }} />
		});

		expect(page.root.hasAttribute('role')).toBe(false);
		expect(Array.from(page.root.shadowRoot.querySelectorAll('kv-toggle-button')).map(button => button.skipTabStop)).toEqual([false, false, false]);
	});
});

describe('Toggle Button Group (unit tests)', () => {
	let page: SpecPage;
	let component: KvToggleButtonGroup;

	const toggleButtonsMock = cloneDeep(TOGGLE_BUTTON_ITEMS);

	describe('when rendering with default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleButtonGroup],
				template: () => <kv-toggle-button-group buttons={toggleButtonsMock}></kv-toggle-button-group>
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the correct component tabs', () => {
			expect(component.buttons).toEqual([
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
					label: 'Option 4',
					checked: true
				}
			]);
		});

		it('should not be a radio group without radios', () => {
			expect(page.root?.hasAttribute('role')).toBe(false);
		});
	});

	describe('when rendering with radios', () => {
		const render = async (props: { radioControlType?: ERadioControlType; buttons?: IToggleButton[] } = {}) => {
			page = await newSpecPage({
				components: [KvToggleButtonGroup, KvToggleButton, KvRadio],
				template: () => <kv-toggle-button-group buttons={props.buttons ?? toggleButtonsMock} radioControlType={props.radioControlType} withRadio></kv-toggle-button-group>
			});
		};
		const roles = () =>
			Array.from(page.root?.shadowRoot?.querySelectorAll('kv-toggle-button') ?? []).map(button =>
				button.shadowRoot?.querySelector('kv-radio')?.shadowRoot?.querySelector('.circle')?.getAttribute('role')
			);

		it('should be a radio group of radios by default', async () => {
			await render();

			expect(page.root?.getAttribute('role')).toBe('radiogroup');
			expect(roles()).toEqual(['radio', 'radio', 'radio', 'radio']);
		});

		it('should be checkboxes, not a radio group, when a checked button can be unchecked or several checked at once', async () => {
			await render({ radioControlType: ERadioControlType.Checkbox });

			expect(page.root?.hasAttribute('role')).toBe(false);
			expect(roles()).toEqual(['checkbox', 'checkbox', 'checkbox', 'checkbox']);
		});

		it("should let a button's own control type win over the group's", async () => {
			await render({ buttons: toggleButtonsMock.map(button => ({ ...button, radioControlType: ERadioControlType.Checkbox })) });

			expect(page.root?.hasAttribute('role')).toBe(false);
			expect(roles()).toEqual(['checkbox', 'checkbox', 'checkbox', 'checkbox']);
		});
	});
});

describe('Toggle Button Group (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleButtonGroup, KvToggleButton],
				template: () => <kv-toggle-button-group buttons={TOGGLE_BUTTON_ITEMS} />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleButtonGroup, KvToggleButton],
				template: () => <kv-toggle-button-group data-test-id="filters" buttons={TOGGLE_BUTTON_ITEMS} />
			});
		});

		it('should derive an id for each toggle button host', () => {
			expect(getTestIds(page.root)).toEqual(['filters-option-opt1', 'filters-option-opt2', 'filters-option-opt3', 'filters-option-opt4']);
			expect(queryTestId(page.root, 'filters-option-opt1').tagName).toBe('KV-TOGGLE-BUTTON');
			expect(queryTestId(page.root, 'filters-option-opt4').getAttribute('value')).toBe('opt4');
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

	describe('when a button has an explicit test id in its custom attributes', () => {
		const buttons: IToggleButton[] = [
			{ value: 'opt1', label: 'Option 1', customAttributes: { 'data-test-id': 'explicit' } },
			{ value: 'opt2', label: 'Option 2' }
		];

		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleButtonGroup, KvToggleButton],
				template: () => <kv-toggle-button-group data-test-id="filters" buttons={buttons} />
			});
		});

		it('should keep the explicit id and not derive one for that button', () => {
			const [explicitButton, derivedButton] = Array.from(page.root.shadowRoot.querySelectorAll('kv-toggle-button'));

			expect(getTestIds(page.root)).toEqual(['explicit', 'filters-option-opt2']);
			expect(explicitButton.hasAttribute('data-test-id')).toBe(false);
			expect(queryTestId(page.root, 'explicit').classList.contains('toggle-button')).toBe(true);
			expect(derivedButton.getAttribute('data-test-id')).toBe('filters-option-opt2');
		});
	});
});
