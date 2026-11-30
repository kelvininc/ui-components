import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { MENU_ITEMS, MENU_TOOLTIP_ITEMS } from '../../test-utils/matrix';
import type { IActionMenuItem } from '../../types';
import { brokerField, expectClosed, expectMenuFocus, menuItem, nextFrames, openMenu, panels, renderMenu } from '../../test-utils/render';

// `kv-tooltip` waits a second before it shows
const SHOWN = { timeout: 3000 };
const [FIRST, , REMOVE] = MENU_TOOLTIP_ITEMS;
const WITH_TOOLTIP = MENU_TOOLTIP_ITEMS.filter(item => item.tooltip);

/** Every tooltip in the document: `kv-tooltip` renders one into a body portal, hidden until its delay ends */
const tooltips = () => Array.from(document.querySelectorAll<HTMLKvTooltipTextElement>('kv-tooltip-text'));
/** The text of each tooltip on screen */
const shownTooltips = () =>
	tooltips()
		.filter(tooltip => tooltip.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
		.map(tooltip => tooltip.text);
/** Where the named action is on screen */
const rect = (label: string) => menuItem(label).element().getBoundingClientRect();
/** The text each action points at with `aria-describedby`, in display order */
const descriptions = () =>
	Array.from(panels()[0].querySelectorAll<HTMLButtonElement>('[role="menuitem"]')).map(item => document.getElementById(item.getAttribute('aria-describedby') ?? '')?.textContent);

afterEach(() => {
	document.body.style.removeProperty('padding-block');
	window.scrollTo(0, 0);
});

describe('action tooltips', () => {
	it('describes each action with its tooltip and keeps its name', async () => {
		const { ref } = await renderMenu(MENU_TOOLTIP_ITEMS);
		expect(descriptions()).toEqual(MENU_TOOLTIP_ITEMS.map(item => item.tooltip));
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await expect.element(menuItem(REMOVE.label)).toHaveAccessibleDescription(REMOVE.tooltip!);
		await expect.element(menuItem(FIRST.label)).toHaveAccessibleDescription(FIRST.tooltip!);
		await expect.element(menuItem(MENU_ITEMS[1].label)).toHaveAccessibleDescription('');
		await expect.element(menuItem(MENU_ITEMS[1].label)).toHaveAccessibleName(MENU_ITEMS[1].label);
	});

	it.each(WITH_TOOLTIP)('shows the tooltip beside the menu while the pointer is on $id; disabled=$disabled', async item => {
		const { ref } = await renderMenu(MENU_TOOLTIP_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await userEvent.hover(menuItem(item.label));
		await expect.poll(shownTooltips, SHOWN).toEqual([item.tooltip]);
		const tooltip = tooltips()[0].getBoundingClientRect();
		const menu = panels()[0].getBoundingClientRect();
		expect(tooltip.right <= menu.left || tooltip.left >= menu.right).toBe(true);
		await userEvent.hover(menuItem(MENU_ITEMS[1].label));
		await expect.poll(tooltips).toEqual([]);
	});

	it('keeps the tooltip level with its action in a scrolled page', async () => {
		document.body.style.paddingBlock = '900px';
		const { ref } = await renderMenu(MENU_TOOLTIP_ITEMS);
		window.scrollTo(0, 600);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		expect(window.scrollY).toBe(600);
		await userEvent.hover(menuItem(REMOVE.label));
		await expect.poll(shownTooltips, SHOWN).toEqual([REMOVE.tooltip]);
		const tooltip = tooltips()[0].getBoundingClientRect();
		const action = rect(REMOVE.label);
		expect(tooltip.top < action.bottom && tooltip.bottom > action.top).toBe(true);
	});

	it('removes the tooltip when the keyboard closes the menu, and shows none when it reopens', async () => {
		const { ref } = await renderMenu(MENU_TOOLTIP_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await userEvent.hover(menuItem(REMOVE.label));
		await expect.poll(shownTooltips, SHOWN).toEqual([REMOVE.tooltip]);
		await userEvent.keyboard('{Escape}');
		await expectClosed();
		await expect.poll(tooltips).toEqual([]);
		await userEvent.hover(brokerField());
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await nextFrames();
		expect(tooltips()).toEqual([]);
	});

	it('removes the tooltip when its action is chosen', async () => {
		const { ref, selected } = await renderMenu(MENU_TOOLTIP_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await userEvent.hover(menuItem(REMOVE.label));
		await expect.poll(shownTooltips, SHOWN).toEqual([REMOVE.tooltip]);
		await userEvent.click(menuItem(REMOVE.label));
		await expect.poll(() => selected.mock.calls).toEqual([['remove']]);
		await expectClosed();
		await expect.poll(tooltips).toEqual([]);
	});

	it('keeps every row as wide and as tall as a row without a tooltip', async () => {
		const { ref } = await renderMenu(MENU_TOOLTIP_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		const plain = rect(MENU_ITEMS[1].label);
		expect(plain.height).toBe(32);
		await expect
			.poll(() => WITH_TOOLTIP.map(item => [rect(item.label).width, rect(item.label).height, rect(item.label).left]))
			.toEqual(WITH_TOOLTIP.map(() => [plain.width, plain.height, plain.left]));
	});

	it('removes the tooltip when its action loses it', async () => {
		const { ref, rerender } = await renderMenu(MENU_TOOLTIP_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-down');
		await userEvent.hover(menuItem(REMOVE.label));
		await expect.poll(shownTooltips, SHOWN).toEqual([REMOVE.tooltip]);
		await rerender(MENU_TOOLTIP_ITEMS.map((item): IActionMenuItem => ({ ...item, tooltip: undefined })));
		await expect.poll(tooltips).toEqual([]);
		await expect.element(menuItem(REMOVE.label)).toHaveAccessibleDescription('');
	});

	it('opens on a first action with a tooltip and moves through the actions in order', async () => {
		const { ref, selected } = await renderMenu(MENU_TOOLTIP_ITEMS.map(item => ({ ...item, disabled: false })));
		await openMenu(ref);
		await expectMenuFocus('move-up');
		await userEvent.keyboard('{ArrowDown}');
		await expectMenuFocus('move-down');
		await userEvent.keyboard('{ArrowDown}');
		await expectMenuFocus('remove');
		await userEvent.keyboard('{ArrowDown}');
		await expectMenuFocus('move-up');
		await userEvent.keyboard('{End}{Enter}');
		await expect.poll(() => selected.mock.calls).toEqual([['remove']]);
	});

	it('keeps focus on an action that gains or loses its tooltip', async () => {
		const { ref, rerender } = await renderMenu(MENU_ITEMS);
		await openMenu(ref);
		await expectMenuFocus('move-up');
		await rerender(MENU_ITEMS.map(item => (item.id === 'move-up' ? { ...item, tooltip: FIRST.tooltip } : item)));
		await expectMenuFocus('move-up');
		await expect.element(menuItem(FIRST.label)).toHaveAccessibleDescription(FIRST.tooltip!);
		await rerender(MENU_ITEMS);
		await expectMenuFocus('move-up');
		await expect.element(menuItem(FIRST.label)).toHaveAccessibleDescription('');
	});
});
