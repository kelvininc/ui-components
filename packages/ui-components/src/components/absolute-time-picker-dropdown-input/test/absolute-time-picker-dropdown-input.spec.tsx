import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvAbsoluteTimePickerDropdownInput } from '../absolute-time-picker-dropdown-input';
import { h } from '@stencil/core';
import { EAbsoluteTimePickerMode, EIconName } from '../../../types';
import { DATE_TIME_INPUT_DATE_FORMAT } from '../absolute-time-picker-dropdown-input.config';
import type { SelectedTimeState } from '../absolute-time-picker-dropdown-input.types';
import { KvDropdownBase } from '../../dropdown-base/dropdown-base';
import { KvPortal } from '../../portal/portal';
import { KvDateTimeInput } from '../../date-time-input/date-time-input';
import { KvCalendar } from '../../calendar/calendar';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe.each([EAbsoluteTimePickerMode.Single, EAbsoluteTimePickerMode.Range])('Absolute Time Picker Dropdown Input prop updates (%s)', mode => {
	let page: SpecPage;
	const appliedStart = Date.UTC(2026, 9, 13, 14, 58);
	const appliedEnd = Date.UTC(2026, 9, 14, 14, 58);
	const applied: SelectedTimeState = mode === EAbsoluteTimePickerMode.Single ? [appliedStart] : [appliedStart, appliedEnd];
	const inputs = () => Array.from(page.root.querySelectorAll('kv-date-time-input'));
	const values = () => inputs().map(input => input.getAttribute('value'));
	const edit = async () => {
		inputs()[0].dispatchEvent(new CustomEvent('inputFocus'));
		page.root.querySelector('kv-calendar').dispatchEvent(new CustomEvent('clickDate', { detail: { date: '2026-10-05' } }));
		await page.waitForChanges();
	};

	beforeEach(async () => {
		page = await newSpecPage({
			components: [KvAbsoluteTimePickerDropdownInput],
			template: () => <kv-absolute-time-picker-dropdown-input mode={mode} initialDate={appliedStart} selectedTime={applied} timezone={{ name: 'UTC', offset: 0 }} />
		});
	});

	it('should preserve the draft and commit it on close when equivalent selection and timezone props are supplied', async () => {
		const onChange = jest.fn();
		page.root.addEventListener('selectedTimeChange', onChange);
		await edit();
		const draft = values();
		page.root.timezone = { name: 'UTC', offset: 0 };
		page.root.selectedTime = [...applied];
		await page.waitForChanges();

		expect(values()).toEqual(draft);
		expect(values()[0]).toBe('05-10-2026 00:00');
		expect(onChange).not.toHaveBeenCalled();
		page.root.querySelector('kv-dropdown-base').dispatchEvent(new CustomEvent('clickOutside'));
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange.mock.calls[0][0].detail).toEqual(mode === EAbsoluteTimePickerMode.Single ? [Date.UTC(2026, 9, 5)] : [Date.UTC(2026, 9, 5), appliedEnd]);
	});

	it.each([false, true])('should reformat inputs and preserve committed timestamps when the timezone changes (replace selection: %s)', async replaceSelection => {
		const onChange = jest.fn();
		page.root.addEventListener('selectedTimeChange', onChange);
		page.root.timezone = { name: 'Europe/Lisbon', offset: 60 };
		if (replaceSelection) page.root.selectedTime = [...applied];
		await page.waitForChanges();

		expect(values()).toEqual(mode === EAbsoluteTimePickerMode.Single ? ['13-10-2026 15:58'] : ['13-10-2026 15:58', '14-10-2026 15:58']);
		expect(onChange).not.toHaveBeenCalled();
		inputs()[0].dispatchEvent(new CustomEvent('inputFocus'));
		await page.waitForChanges();
		page.root.querySelector('kv-dropdown-base').dispatchEvent(new CustomEvent('clickOutside'));
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange.mock.calls[0][0].detail).toEqual(applied);
	});

	it.each([false, true])('should populate the new inputs when the mode changes (replace selection: %s)', async replaceSelection => {
		const selectedRange: SelectedTimeState = [appliedStart, appliedEnd];
		page.root.selectedTime = selectedRange;
		await page.waitForChanges();
		const onChange = jest.fn();
		page.root.addEventListener('selectedTimeChange', onChange);
		if (replaceSelection) page.root.selectedTime = [...selectedRange];
		page.root.mode = mode === EAbsoluteTimePickerMode.Single ? EAbsoluteTimePickerMode.Range : EAbsoluteTimePickerMode.Single;
		await page.waitForChanges();

		expect(values()).toEqual(mode === EAbsoluteTimePickerMode.Single ? ['13-10-2026 14:58', '14-10-2026 14:58'] : ['13-10-2026 14:58']);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('should preserve a pending selection when another empty array is supplied', async () => {
		page.root.selectedTime = [];
		await page.waitForChanges();
		await edit();
		const draft = values();
		page.root.selectedTime = [];
		await page.waitForChanges();

		expect(values()).toEqual(draft);
		expect(values()[0]).toBe('05-10-2026 00:00');
	});

	it('should synchronize genuine external changes and clears while editing', async () => {
		await edit();
		page.root.selectedTime = [Date.UTC(2026, 9, 7)];
		await page.waitForChanges();
		expect(values()[0]).toBe('07-10-2026 00:00');

		page.root.selectedTime = [];
		await page.waitForChanges();
		expect(values().every(value => value === '')).toBe(true);
	});
});

describe('Absolute Time Picker Dropdown Input (unit tests)', () => {
	let page: SpecPage;

	// This component in testing should always consider an initial date
	// to prevent snapshots changes
	describe('when default props and initial date are used', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} />
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('renders two calendars by default with only the outer navigation arrows', () => {
			const calendars = page.root.querySelectorAll('kv-calendar');
			expect(calendars.length).toBe(2);
			// First calendar: previous arrow only
			expect(calendars[0].hasAttribute('displaypreviousmontharrow')).toBe(true);
			expect(calendars[0].hasAttribute('displaynextmontharrow')).toBe(false);
			// Last calendar: next arrow only
			expect(calendars[1].hasAttribute('displaypreviousmontharrow')).toBe(false);
			expect(calendars[1].hasAttribute('displaynextmontharrow')).toBe(true);
		});
	});

	describe('when numberOfCalendars is set to 1', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} numberOfCalendars={1} />
			});
		});

		it('renders a single calendar exposing both navigation arrows', () => {
			const calendars = page.root.querySelectorAll('kv-calendar');
			expect(calendars.length).toBe(1);
			expect(calendars[0].hasAttribute('displaypreviousmontharrow')).toBe(true);
			expect(calendars[0].hasAttribute('displaynextmontharrow')).toBe(true);
		});
	});

	describe('when numberOfCalendars is set to 3', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} numberOfCalendars={3} />
			});
		});

		it('renders three consecutive calendars with arrows only on the outer ones', () => {
			const calendars = page.root.querySelectorAll('kv-calendar');
			expect(calendars.length).toBe(3);
			// First: previous only
			expect(calendars[0].hasAttribute('displaypreviousmontharrow')).toBe(true);
			expect(calendars[0].hasAttribute('displaynextmontharrow')).toBe(false);
			// Middle: no arrows
			expect(calendars[1].hasAttribute('displaypreviousmontharrow')).toBe(false);
			expect(calendars[1].hasAttribute('displaynextmontharrow')).toBe(false);
			// Last: next only
			expect(calendars[2].hasAttribute('displaypreviousmontharrow')).toBe(false);
			expect(calendars[2].hasAttribute('displaynextmontharrow')).toBe(true);
			// Consecutive months
			expect(calendars[0].getAttribute('initialdate')).toBe('2023-04-12');
			expect(calendars[1].getAttribute('initialdate')).toBe('2023-05-12');
			expect(calendars[2].getAttribute('initialdate')).toBe('2023-06-12');
		});
	});

	describe('when a value below the minimum is provided', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} numberOfCalendars={0} />
			});
		});

		it('never renders fewer than one calendar', () => {
			expect(page.root.querySelectorAll('kv-calendar').length).toBe(1);
		});
	});

	describe('when a non-integer numberOfCalendars is provided', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} numberOfCalendars={2.5} />
			});
		});

		it('floors the value instead of crashing on Array(size)', () => {
			expect(page.root.querySelectorAll('kv-calendar').length).toBe(2);
		});
	});

	describe('when fromInputConfig and toInputConfig are provided', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => (
					<kv-absolute-time-picker-dropdown-input
						initialDate={1681319856833}
						fromInputConfig={{ label: 'Start', placeholder: 'Pick a start', leftIcon: EIconName.Time }}
						toInputConfig={{ label: 'End', placeholder: 'Pick an end' }}
					/>
				)
			});
		});

		it('applies the label, placeholder and left icon overrides to the correct input', () => {
			const [fromInput, toInput] = Array.from(page.root.querySelectorAll('kv-date-time-input'));
			expect(fromInput.getAttribute('label')).toBe('Start');
			expect(fromInput.getAttribute('placeholder')).toBe('Pick a start');
			expect(fromInput.getAttribute('lefticon')).toBe(EIconName.Time);
			expect(toInput.getAttribute('label')).toBe('End');
			expect(toInput.getAttribute('placeholder')).toBe('Pick an end');
		});

		it('keeps component-controlled props intact when a config is provided', () => {
			const [fromInput, toInput] = Array.from(page.root.querySelectorAll('kv-date-time-input'));
			// value, inputStyleType and dateFormat are owned by the component regardless of the config
			expect(fromInput.getAttribute('value')).toBe('');
			expect(toInput.getAttribute('value')).toBe('');
			expect(fromInput.getAttribute('inputstyletype')).toBe('merged-left');
			expect(toInput.getAttribute('inputstyletype')).toBe('merged-right');
			expect(fromInput.getAttribute('dateformat')).toBe(DATE_TIME_INPUT_DATE_FORMAT);
		});
	});

	describe('when in single mode with fromInputConfig', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvAbsoluteTimePickerDropdownInput],
				template: () => (
					<kv-absolute-time-picker-dropdown-input
						initialDate={1681319856833}
						mode={EAbsoluteTimePickerMode.Single}
						fromInputConfig={{ label: 'When', placeholder: 'Pick a moment' }}
					/>
				)
			});
		});

		it('uses fromInputConfig on the single input', () => {
			const inputs = page.root.querySelectorAll('kv-date-time-input');
			expect(inputs.length).toBe(1);
			expect(inputs[0].getAttribute('label')).toBe('When');
			expect(inputs[0].getAttribute('placeholder')).toBe('Pick a moment');
		});
	});
});

describe('Absolute Time Picker Dropdown Input (test ids)', () => {
	const COMPONENTS = [KvAbsoluteTimePickerDropdownInput, KvDropdownBase, KvPortal, KvDateTimeInput, KvCalendar];
	let page: SpecPage;

	/** The test ids without the calendar day ids, whose dates depend on the month shown. */
	const withoutDays = (testIds: string[]): string[] => testIds.filter(testId => !testId.includes('-day-'));

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-absolute-time-picker-dropdown-input initialDate={1681319856833} isDropdownOpen />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id in range mode', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-absolute-time-picker-dropdown-input data-test-id="revert" initialDate={1681319856833} isDropdownOpen />
			});
		});

		it('should derive the from and to input ids, chained into the inputs', () => {
			expect(getTestIds(page.root)).toEqual([
				'revert-from',
				'revert-from-label',
				'revert-from-input',
				'revert-from-help-text',
				'revert-to',
				'revert-to-label',
				'revert-to-input',
				'revert-to-action',
				'revert-to-help-text'
			]);
			expect(queryTestId(page.root, 'revert-from').tagName).toBe('KV-DATE-TIME-INPUT');
			expect(queryTestId(page.root, 'revert-to-action').classList.contains('right-container')).toBe(true);
		});

		it('should derive the list and calendar ids on the content moved into the portal', () => {
			const list = queryTestId(page.body, 'revert-list');

			expect(list.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(list)).toBe(false);
			expect(withoutDays(getTestIds(list))).toEqual([
				'revert-calendar-0',
				'revert-calendar-0-prev',
				'revert-calendar-0-title',
				'revert-calendar-0-next',
				'revert-calendar-1',
				'revert-calendar-1-prev',
				'revert-calendar-1-title',
				'revert-calendar-1-next'
			]);
			expect(getTestIds(list)).toContain('revert-calendar-1-day-2023-05-31');
		});

		it('should never repeat a test id', () => {
			const testIds = getTestIds(page.body);

			expect(new Set(testIds).size).toBe(testIds.length);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update every derived id, in the portal too', () => {
				const testIds = getTestIds(page.body);

				expect(testIds).toEqual(expect.arrayContaining(['other-from-input', 'other-to-action', 'other-list', 'other-calendar-0-prev', 'other-calendar-1-next']));
				expect(testIds.filter(testId => testId.startsWith('revert'))).toEqual([]);
			});
		});
	});

	describe('when the host has a test id in single mode with three calendars', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => (
					<kv-absolute-time-picker-dropdown-input
						data-test-id="revert"
						mode={EAbsoluteTimePickerMode.Single}
						initialDate={1681319856833}
						numberOfCalendars={3}
						fromInputConfig={{ label: 'Date' }}
						isDropdownOpen
					/>
				)
			});
		});

		it('should derive the date input id instead of the range inputs', () => {
			expect(getTestIds(page.root)).toEqual(['revert-date', 'revert-date-label', 'revert-date-input', 'revert-date-action', 'revert-date-help-text']);
		});

		it('should derive one calendar id per calendar, by index', () => {
			const list = queryTestId(page.body, 'revert-list');

			expect(withoutDays(getTestIds(list)).filter(testId => /^revert-calendar-\d$/.test(testId))).toEqual(['revert-calendar-0', 'revert-calendar-1', 'revert-calendar-2']);
		});
	});
});
