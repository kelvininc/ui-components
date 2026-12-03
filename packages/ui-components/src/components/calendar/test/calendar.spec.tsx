import { SpecPage, h } from '@stencil/core/internal';
import { KvCalendar } from '../calendar';
import { newSpecPage } from '@stencil/core/testing';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Calendar (unit tests)', () => {
	let page: SpecPage;
	let component: KvCalendar;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCalendar],
				template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should initialize `month` and `year` correctly', () => {
			const expectedTodayMonth = 8;
			const expectedTodayYear = 2022;

			expect(component.month).toBe(expectedTodayMonth);
			expect(component.year).toBe(expectedTodayYear);
		});
	});

	describe('when selected dates is passed', () => {
		describe('and all dates are valid', () => {
			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06', '2022-08-07']}></kv-calendar>
				});
				component = page.rootInstance;
			});

			it('should match the snapshot', () => {
				expect(page.root).toMatchSnapshot();
			});
		});

		describe('and one date is invalid', () => {
			it('should throw a validation error', async () => {
				await expect(
					newSpecPage({
						components: [KvCalendar],
						template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', 'invalid-date', '2022-08-07']}></kv-calendar>
					})
				).rejects.toThrow('Selected date should be an array with valid dates');
			});
		});
	});

	describe('when initial date is passed', () => {
		describe('and is a valid date', () => {
			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					html: '<kv-calendar initial-date="2022-08-01"></kv-calendar>'
				});
				component = page.rootInstance;
			});

			it('should match the snapshot', () => {
				expect(page.root).toMatchSnapshot();
			});

			it('should initialize `month` and `year` to the initial date', () => {
				const expectedTodayMonth = 8;
				const expectedTodayYear = 2022;

				expect(component.month).toBe(expectedTodayMonth);
				expect(component.year).toBe(expectedTodayYear);
			});
		});

		describe('and is an invalid date', () => {
			it('should throw a validation error', async () => {
				await expect(
					newSpecPage({
						components: [KvCalendar],
						html: '<kv-calendar initial-date="not-a-valid-initial-date"></kv-calendar>'
					})
				).rejects.toThrow('Initial date should be a valid date');
			});
		});
	});

	describe('when disabled dates is passed', () => {
		describe('and all dates are valid', () => {
			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" disabledDates={['2022-08-05', '2022-08-06', '2022-08-07']}></kv-calendar>
				});
				component = page.rootInstance;
			});

			it('should match the snapshot', () => {
				expect(page.root).toMatchSnapshot();
			});
		});

		describe('and one date is invalid', () => {
			it('should throw a validation error', async () => {
				await expect(
					newSpecPage({
						components: [KvCalendar],
						template: () => <kv-calendar initialDate="2022-08-01" disabledDates={['2022-08-05', 'invalid-date', '2022-08-07']}></kv-calendar>
					})
				).rejects.toThrow('Disabled dates should be an array with valid dates');
			});
		});
	});

	describe('when `isDayDisabled` is called', () => {
		describe('with a day on the disabled dates', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" disabledDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayDisabled(5);
			});

			it('should return `true`', () => {
				expect(result).toBe(true);
			});
		});

		describe('with a day below the minimum date', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" minDate="2022-08-05"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayDisabled(4);
			});

			it('should return `true`', () => {
				expect(result).toBe(true);
			});
		});

		describe('with a day above the maximum date', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" maxDate="2022-08-05"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayDisabled(6);
			});

			it('should return `true`', () => {
				expect(result).toBe(true);
			});
		});

		describe('with a not disabled day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" minDate="2022-08-04" disabledDates={['2022-08-05']} maxDate="2022-08-07"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayDisabled(6);
			});

			it('should return `false`', () => {
				expect(result).toBe(false);
			});
		});
	});

	describe('when `isDayActive` is called', () => {
		describe('with a day on the selected dates', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayActive(5);
			});

			it('should return `true`', () => {
				expect(result).toBe(true);
			});
		});

		describe('with a day not on the selected dates', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-06']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayActive(5);
			});

			it('should return `false`', () => {
				expect(result).toBe(false);
			});
		});
	});

	describe('when `onMouseEnter` is called', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCalendar],
				template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
			});
			component = page.rootInstance;
			component.onMouseEnter(5);
		});

		it('should set update hovered day state', () => {
			expect(component.hoveredDay).toBe(5);
		});
	});

	describe('when `onMouseLeave` is called', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCalendar],
				template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
			});
			component = page.rootInstance;
			component.onMouseEnter(5);
			component.onMouseLeave(5);
		});

		it('should set reset hovered day state', () => {
			expect(component.hoveredDay).toBeUndefined();
		});
	});

	describe('when `getSelectedRange` is called', () => {
		describe('and selected dates is empty', () => {
			let result: [] | [string] | [string, string];

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={[]}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.getSelectedRange();
			});

			it('should return empty array', () => {
				expect(result).toEqual([]);
			});
		});

		describe('and selected dates only has one element', () => {
			let result: [] | [string] | [string, string];

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.getSelectedRange();
			});

			it('should return an array with only the selected date', () => {
				expect(result).toEqual(['2022-08-05']);
			});
		});

		describe('and selected dates have multiple dates', () => {
			let result: [] | [string] | [string, string];

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06', '2022-08-07']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.getSelectedRange();
			});

			it('should return an array with the first and last element of the selected dates array', () => {
				expect(result).toEqual(['2022-08-05', '2022-08-07']);
			});
		});
	});

	describe('when `isDayInRange` is called', () => {
		describe('and the day is disabled', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" disabledDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayInRange(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and there is no day selected', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayInRange(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and there is day hovered', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isDayInRange(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and there is multiple days selected', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06', '2022-08-07']}></kv-calendar>
				});
				component = page.rootInstance;
				component.hoveredDay = 9;
				result = component.isDayInRange(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and day not is between the start date and the hovered day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				component.hoveredDay = 9;
				result = component.isDayInRange(10);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and day is between the start date and the hovered day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
				});
				component = page.rootInstance;
				component.hoveredDay = 9;
				result = component.isDayInRange(7);
			});

			it('should return true', () => {
				expect(result).toBe(true);
			});
		});
	});

	describe('when `isSelectedStartDay` is called', () => {
		describe('and there is no day selected', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedStartDay(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and the is not the first selected day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedStartDay(6);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and the is the first selected day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedStartDay(5);
			});

			it('should return true', () => {
				expect(result).toBe(true);
			});
		});
	});

	describe('when `isSelectedEndDay` is called', () => {
		describe('and there is no day selected', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01"></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedEndDay(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and there is only one day selected', () => {
			describe('and the not day the selected day', () => {
				let result: boolean;

				beforeEach(async () => {
					page = await newSpecPage({
						components: [KvCalendar],
						template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
					});
					component = page.rootInstance;
					result = component.isSelectedEndDay(6);
				});

				it('should return false', () => {
					expect(result).toBe(false);
				});
			});

			describe('and the day the selected day', () => {
				let result: boolean;

				beforeEach(async () => {
					page = await newSpecPage({
						components: [KvCalendar],
						template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05']}></kv-calendar>
					});
					component = page.rootInstance;
					result = component.isSelectedEndDay(5);
				});

				it('should return true', () => {
					expect(result).toBe(true);
				});
			});
		});

		describe('and the is not the last selected day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedEndDay(5);
			});

			it('should return false', () => {
				expect(result).toBe(false);
			});
		});

		describe('and the is the last selected day', () => {
			let result: boolean;

			beforeEach(async () => {
				page = await newSpecPage({
					components: [KvCalendar],
					template: () => <kv-calendar initialDate="2022-08-01" selectedDates={['2022-08-05', '2022-08-06']}></kv-calendar>
				});
				component = page.rootInstance;
				result = component.isSelectedEndDay(6);
			});

			it('should return true', () => {
				expect(result).toBe(true);
			});
		});
	});
});

describe('Calendar (test ids)', () => {
	let page: SpecPage;

	/** The day ids a calendar derives for the first `days` days of a `YYYY-MM` month. */
	const getDayIds = (hostId: string, yearMonth: string, days: number): string[] =>
		Array.from({ length: days }, (_, index) => `${hostId}-day-${yearMonth}-${`${index + 1}`.padStart(2, '0')}`);

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCalendar],
				template: () => <kv-calendar initialDate="2022-08-01" />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCalendar],
				template: () => <kv-calendar data-test-id="calendar" initialDate="2022-08-01" />
			});
		});

		it('should derive the navigation, title and current month day ids', () => {
			expect(getTestIds(page.root)).toEqual(['calendar-prev', 'calendar-title', 'calendar-next', ...getDayIds('calendar', '2022-08', 31)]);
		});

		it('should put the navigation and title ids on the header elements', () => {
			const navigators = page.root.shadowRoot.querySelectorAll('.navigator');

			expect(queryTestId(page.root, 'calendar-prev')).toBe(navigators[0]);
			expect(queryTestId(page.root, 'calendar-next')).toBe(navigators[1]);
			expect(queryTestId(page.root, 'calendar-title').classList.contains('month')).toBe(true);
		});

		it('should put the day ids on the current month calendar day hosts only', () => {
			const day = queryTestId(page.root, 'calendar-day-2022-08-09');

			expect(day.tagName).toBe('KV-CALENDAR-DAY');
			expect(day.getAttribute('day')).toBe('9');
			expect(page.root.shadowRoot.querySelectorAll('kv-calendar-day[disabled]:not([data-test-id])').length).toBeGreaterThan(0);
		});

		describe('and the displayed month changes', () => {
			beforeEach(async () => {
				(queryTestId(page.root, 'calendar-prev') as HTMLElement).click();
				await page.waitForChanges();
			});

			it('should derive the day ids of the new month', () => {
				expect(getTestIds(page.root)).toEqual(['calendar-prev', 'calendar-title', 'calendar-next', ...getDayIds('calendar', '2022-07', 31)]);
			});
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update every derived id', () => {
				expect(getTestIds(page.root)).toEqual(['other-prev', 'other-title', 'other-next', ...getDayIds('other', '2022-08', 31)]);
			});
		});
	});
});
