import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { cloneDeep } from 'lodash-es';
import { KvTabNavigation } from '../tab-navigation';
import { TAB_ITEMS } from './tab-navigation.mock';
import { h } from '@stencil/core';
import { KvTabItem } from '../../tab-item/tab-item';
import { ETabItemType } from '../../tab-item/tab-item.types';
import { ITabNavigationItem } from '../tab-navigation.types';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';
import { BADGE_FONT_DESCRIPTION, TEXT_FONT_DESCRIPTION } from '../tab-navigation.config';
import { calculatePrimaryTabWidths } from '../tab-navigation.utils';

describe('Tab Navigation (unit tests)', () => {
	let page: SpecPage;
	let component: KvTabNavigation;

	const tabsMock = cloneDeep(TAB_ITEMS);
	const fonts = { load: jest.fn().mockResolvedValue([]), ready: Promise.resolve() };
	const mockIntersectionObserver = jest.fn(() => ({
		observe: () => null,
		disconnect: () => null
	}));

	beforeAll(() => {
		Object.defineProperty(global, 'IntersectionObserver', { value: mockIntersectionObserver });
		Object.defineProperty(document, 'fonts', { value: fonts });
	});

	describe('when rendering with required props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTabNavigation],
				template: () => <kv-tab-navigation selectedTabKey="tab1" tabs={tabsMock}></kv-tab-navigation>
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the correct component tabs', () => {
			expect(component.tabs).toEqual([
				{
					tabKey: 'tab1',
					label: 'Tab 1'
				},
				{
					tabKey: 'tab2',
					label: 'Tab 1'
				},
				{
					tabKey: 'tab3',
					label: 'Tab 1'
				},
				{
					tabKey: 'tab4',
					label: 'Tab 1'
				},
				{
					tabKey: 'tab5',
					label: 'Tab 1'
				}
			]);
		});
	});

	describe('when the labels and badges use characters outside Latin', () => {
		const tabs: ITabNavigationItem[] = [
			{ tabKey: 'settings', label: 'Настройки', badge: 'Ω 3' },
			{ tabKey: 'data', label: 'Data' }
		];

		beforeEach(async () => {
			fonts.load.mockClear();
			page = await newSpecPage({
				components: [KvTabNavigation],
				template: () => <kv-tab-navigation selectedTabKey="settings" tabs={tabs}></kv-tab-navigation>
			});
			await page.waitForChanges();
		});

		it('should load the font subsets that the labels and badges use before measuring them', () => {
			expect(document.fonts.load).toHaveBeenCalledWith(TEXT_FONT_DESCRIPTION, expect.stringContaining('Настройки'));
			expect(document.fonts.load).toHaveBeenCalledWith(TEXT_FONT_DESCRIPTION, expect.stringContaining('Data'));
			expect(document.fonts.load).toHaveBeenCalledWith(BADGE_FONT_DESCRIPTION, expect.stringContaining('Ω 3'));
		});
	});

	it('should wait for the fallback before measuring tabs when the primary font fails to load', async () => {
		const failure = new Error('Proxima Nova unavailable');
		fonts.load.mockRejectedValueOnce(failure);
		let finishLoading: () => void;
		fonts.ready = new Promise<void>(resolve => {
			finishLoading = resolve;
		});
		const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
		const createElement = jest.spyOn(document, 'createElement');
		try {
			const measurement = calculatePrimaryTabWidths([{ tabKey: 'settings', label: 'Settings', badge: '3' }]);
			await new Promise(resolve => setImmediate(resolve));
			expect(warn).toHaveBeenCalledWith(expect.any(String), failure);
			expect(createElement).not.toHaveBeenCalledWith('canvas');

			finishLoading();
			await measurement;
			expect(createElement).toHaveBeenCalledWith('canvas');
		} finally {
			createElement.mockRestore();
			warn.mockRestore();
		}
	});

	describe('when rendering with required props and notifications', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTabNavigation],
				template: () => <kv-tab-navigation selectedTabKey="tab1" tabs={tabsMock}></kv-tab-navigation>
			});
			component = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Tab Navigation (test ids)', () => {
	let page: SpecPage;

	const tabs: ITabNavigationItem[] = [
		{ tabKey: 'overview', label: 'Overview' },
		{ tabKey: 'Data Streams', label: 'Data Streams' },
		{ tabKey: 'settings', label: 'Settings' }
	];

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTabNavigation, KvTabItem],
				template: () => <kv-tab-navigation type={ETabItemType.Secondary} selectedTabKey="overview" tabs={tabs} />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTabNavigation, KvTabItem],
				template: () => <kv-tab-navigation data-test-id="nav" type={ETabItemType.Secondary} selectedTabKey="overview" tabs={tabs} />
			});
		});

		it('should derive an id for each tab item host', () => {
			expect(getTestIds(page.root)).toEqual(['nav-tab-overview', 'nav-tab-data-streams', 'nav-tab-settings']);
			expect(queryTestId(page.root, 'nav-tab-overview').tagName).toBe('KV-TAB-ITEM');
			expect((queryTestId(page.root, 'nav-tab-settings') as HTMLKvTabItemElement).tabKey).toBe('settings');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-tab-overview', 'other-tab-data-streams', 'other-tab-settings']);
			});
		});
	});

	describe('when a tab has an explicit test id in its custom attributes', () => {
		const tabsWithExplicitId: ITabNavigationItem[] = [
			{ tabKey: 'overview', label: 'Overview', customAttributes: { 'data-test-id': 'explicit' } },
			{ tabKey: 'settings', label: 'Settings' }
		];

		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTabNavigation, KvTabItem],
				template: () => <kv-tab-navigation data-test-id="nav" type={ETabItemType.Secondary} tabs={tabsWithExplicitId} />
			});
		});

		it('should keep the explicit id and not derive one for that tab', () => {
			const [explicitTab, derivedTab] = Array.from(page.root.shadowRoot.querySelectorAll('kv-tab-item'));

			expect(getTestIds(page.root)).toEqual(['explicit', 'nav-tab-settings']);
			expect(explicitTab.hasAttribute('data-test-id')).toBe(false);
			expect(queryTestId(page.root, 'explicit').classList.contains('tab-item-container')).toBe(true);
			expect(derivedTab.getAttribute('data-test-id')).toBe('nav-tab-settings');
		});
	});
});
