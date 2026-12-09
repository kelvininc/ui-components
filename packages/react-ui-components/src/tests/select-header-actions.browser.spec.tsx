import React from 'react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { KvMultiSelectDropdown, KvSelect, KvSelectMultiOptions, KvSingleSelectDropdown } from '../stencil-generated';
import { whenKelvinReady } from '../test-utils/browser';

const ACTION_LABEL = 'Clear option';
const OPTIONS = { assets: { label: 'Assets', value: 'assets' } };

/** A consumer's own header action, for the `select-header-actions` slot of `kv-select` or of a component that forwards it. */
const HEADER_ACTION = <button slot="select-header-actions">{ACTION_LABEL}</button>;

/**
 * Finds the first element that matches a selector in a root or in any shadow root below it.
 *
 * @param root - The document, element or shadow root to search from.
 * @param selector - A CSS selector.
 * @returns The first match, searching the root's own tree before the shadow roots inside it, or `null` when nothing matches.
 * @example
 * ```ts
 * const select = queryDeep(document, 'kv-select');
 * ```
 */
const queryDeep = (root: ParentNode, selector: string): Element | null => {
	const match = root.querySelector(selector);
	if (match) return match;
	for (const element of Array.from(root.querySelectorAll('*'))) {
		const found = element.shadowRoot ? queryDeep(element.shadowRoot, selector) : null;
		if (found) return found;
	}
	return null;
};

/**
 * Renders a component that holds a `kv-select`, directly or inside its shadow root, and waits for both to be ready.
 *
 * @param element - The React element to render.
 * @returns The render result, to rerender with other children, and the `kv-select` the header actions end up in.
 * @example
 * ```tsx
 * const { screen, select } = await renderSelect(<KvSelectMultiOptions options={OPTIONS} />);
 * ```
 */
const renderSelect = async (element: ReactElement) => {
	const screen = await render(element);
	await whenKelvinReady(screen.container.querySelector<HTMLElement>('*'));
	// A dropdown draws its list in a portal outside the container
	await expect.poll(() => queryDeep(document, 'kv-select')).not.toBeNull();
	const select = await whenKelvinReady(queryDeep(document, 'kv-select') as HTMLKvSelectElement);
	return { screen, select };
};

/**
 * The header row that holds the selection actions and the slotted header actions.
 *
 * @param select - A rendered `kv-select`.
 * @returns The row, or `null` while `kv-select` doesn't draw it.
 * @example
 * ```ts
 * expect(getActionsRow(select)).toBeNull();
 * ```
 */
const getActionsRow = (select: HTMLKvSelectElement): Element | null => select.shadowRoot!.querySelector('.footer-actions');

/**
 * Counts the dividers drawn between the actions in the header row.
 *
 * @param select - A rendered `kv-select`.
 * @returns How many dividers the actions row holds, 0 when there is no row.
 * @example
 * ```ts
 * await expect.poll(() => countDividers(select)).toBe(1);
 * ```
 */
const countDividers = (select: HTMLKvSelectElement): number => select.shadowRoot!.querySelectorAll('.footer-actions .divider').length;

/**
 * Whether the consumer's header action is drawn in the actions row: the row's slot holds it, directly or through the
 * slots wrappers forward it with.
 *
 * @param select - The rendered `kv-select` the action ends up in.
 * @returns `true` once the row's slot holds the action, `false` while the row or the action is missing.
 * @example
 * ```ts
 * await expect.poll(() => isActionInRow(select)).toBe(true);
 * ```
 */
const isActionInRow = (select: HTMLKvSelectElement): boolean => {
	const slot = getActionsRow(select)?.querySelector<HTMLSlotElement>('slot[name="select-header-actions"]');
	return slot?.assignedElements({ flatten: true }).some(element => element.textContent === ACTION_LABEL) ?? false;
};

describe('kv-select header actions added and removed after the first render', () => {
	it('should draw the actions row when a direct kv-select gains header actions', async () => {
		const { screen, select } = await renderSelect(<KvSelect />);
		expect(getActionsRow(select)).toBeNull();

		await screen.rerender(<KvSelect>{HEADER_ACTION}</KvSelect>);
		await expect.poll(() => isActionInRow(select)).toBe(true);
		await expect.element(page.getByRole('button', { name: ACTION_LABEL })).toBeVisible();
	});

	it('should drop the actions row when a direct kv-select loses its header actions', async () => {
		const { screen, select } = await renderSelect(<KvSelect>{HEADER_ACTION}</KvSelect>);
		expect(isActionInRow(select)).toBe(true);

		await screen.rerender(<KvSelect />);
		await expect.poll(() => getActionsRow(select)).toBeNull();
	});

	it('should add and remove the divider after Clear when a direct kv-select gains and loses header actions', async () => {
		const { screen, select } = await renderSelect(<KvSelect selectionClearable />);
		expect(countDividers(select)).toBe(0);

		await screen.rerender(<KvSelect selectionClearable>{HEADER_ACTION}</KvSelect>);
		await expect.poll(() => isActionInRow(select)).toBe(true);
		await expect.poll(() => countDividers(select)).toBe(1);

		await screen.rerender(<KvSelect selectionClearable />);
		await expect.poll(() => countDividers(select)).toBe(0);
		expect(getActionsRow(select)).not.toBeNull();
	});

	it('should follow header actions that kv-select-multi-options forwards', async () => {
		const { screen, select } = await renderSelect(<KvSelectMultiOptions options={OPTIONS} />);
		expect(getActionsRow(select)).toBeNull();

		await screen.rerender(<KvSelectMultiOptions options={OPTIONS}>{HEADER_ACTION}</KvSelectMultiOptions>);
		await expect.poll(() => isActionInRow(select)).toBe(true);
		await expect.element(page.getByRole('button', { name: ACTION_LABEL })).toBeVisible();

		await screen.rerender(<KvSelectMultiOptions options={OPTIONS} />);
		await expect.poll(() => getActionsRow(select)).toBeNull();
	});
});

// These dropdowns have no shadow root: Stencil moves their slotted content into the list when the dropdown renders,
// not when content is added later, so these cases render the action from the start
describe('kv-select header actions forwarded by a dropdown from its first render', () => {
	it('should draw the actions row for header actions in kv-single-select-dropdown', async () => {
		const { select } = await renderSelect(
			<KvSingleSelectDropdown options={OPTIONS} isOpen>
				{HEADER_ACTION}
			</KvSingleSelectDropdown>
		);
		await expect.poll(() => isActionInRow(select)).toBe(true);
		await expect.element(page.getByRole('button', { name: ACTION_LABEL })).toBeVisible();
	});

	it('should draw the actions row for header actions in kv-multi-select-dropdown', async () => {
		const { select } = await renderSelect(
			<KvMultiSelectDropdown options={OPTIONS} isOpen selectionClearable={false}>
				{HEADER_ACTION}
			</KvMultiSelectDropdown>
		);
		await expect.poll(() => isActionInRow(select)).toBe(true);
		await expect.element(page.getByRole('button', { name: ACTION_LABEL })).toBeVisible();
	});
});
