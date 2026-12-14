import { BADGE_FONT_DESCRIPTION, BADGE_PADDING_PX, TAB_ITEM_GAP_PX, TAB_ITEM_ICON_WIDTH_PX, TAB_ITEM_PADDING_PX, TEXT_FONT_DESCRIPTION } from './tab-navigation.config';
import { ISelectedTabIndicatorConfig, ITabNavigationItem } from './tab-navigation.types';

/**
 * Measures the left offset and width of each primary tab, for the selected-tab indicator.
 *
 * The label and badge text determines which Unicode subsets of Inter to load for fallback.
 * The leading space requests the Latin subset even when there is no text.
 * @param tabs - The tabs, in display order.
 * @returns The indicator's left offset and width for each tab key, in pixels.
 * @example
 * ```ts
 * const config = await calculatePrimaryTabWidths([{ tabKey: 'settings', label: 'Settings', badge: '3' }]);
 * config.settings.left; // '0': the first tab starts the row
 * ```
 */
export const calculatePrimaryTabWidths = async (tabs: ITabNavigationItem[]) => {
	try {
		await Promise.all([
			document.fonts.load(TEXT_FONT_DESCRIPTION, ` ${tabs.map(({ label }) => label).join('')}`),
			document.fonts.load(BADGE_FONT_DESCRIPTION, ` ${tabs.map(({ badge }) => badge ?? '').join('')}`)
		]);
	} catch (error) {
		// A failed face can reject load() while the fallback is still downloading.
		console.warn('Could not load a tab font. Measuring with the available fonts.', error);
		await document.fonts.ready;
	}

	const textMeasuringCanvas = document.createElement('canvas');
	const textCtx = textMeasuringCanvas.getContext('2d');
	textCtx.font = TEXT_FONT_DESCRIPTION;

	const badgeMeasuringCanvas = document.createElement('canvas');
	const badgeCtx = badgeMeasuringCanvas.getContext('2d');
	badgeCtx.font = BADGE_FONT_DESCRIPTION;

	const values = tabs.reduce<Record<string, ISelectedTabIndicatorConfig>>((acc, { tabKey, label, tagIcon, badge }, idx) => {
		const previousTab = idx > 0 ? tabs[idx - 1] : undefined;
		const leftOffset = previousTab ? +acc[previousTab.tabKey].width + +acc[previousTab.tabKey].left : 0;
		const tagIconWidth = tagIcon ? TAB_ITEM_ICON_WIDTH_PX + TAB_ITEM_GAP_PX : 0;
		const textWidth = Math.round(textCtx.measureText(label).width);
		const badgeWidth = badge ? Math.round(badgeCtx.measureText(badge).width) + BADGE_PADDING_PX + TAB_ITEM_GAP_PX : 0;

		acc[tabKey] = {
			left: `${leftOffset}`,
			width: `${textWidth + TAB_ITEM_PADDING_PX + tagIconWidth + badgeWidth}`
		};

		return acc;
	}, {});

	return values;
};
