export const hasAnyVisibleElement = (element: HTMLElement, selector: string): boolean => {
	const foundElements = element.querySelectorAll(selector);

	return Array.from(foundElements).some(el => el.clientHeight > 0 && el.clientWidth > 0);
};

/**
 * The elements a host's named slot holds, with a forwarded slot resolved to what it carries. A wrapper
 * that passes the slot on (`kv-select-multi-options` does, for `kv-single-select-dropdown`) puts a
 * `<slot>` there, which never has a box of its own.
 *
 * @param host - The element whose direct children are read; only children whose `slot` attribute is `name` count.
 * @param name - The slot name.
 * @returns The matching children in document order, each forwarded `<slot>` replaced by the elements it carries,
 * flattened through further forwarded slots. An empty array when the slot holds nothing.
 * @example
 * ```ts
 * const actions = getSlottedElements(this.el, 'select-header-actions');
 * ```
 */
const getSlottedElements = (host: HTMLElement, name: string): Element[] =>
	Array.from(host.children)
		.filter(child => child.getAttribute('slot') === name)
		.flatMap(child => (child.tagName === 'SLOT' ? ((child as HTMLSlotElement).assignedElements?.({ flatten: true }) ?? []) : [child]));

/**
 * Whether the host's named slot holds anything to show. Content is not measured: while the row that shows it isn't
 * drawn, the slot waits in a hidden container, so its content has no box until this says so. Only `hidden` content
 * counts as none.
 *
 * @param host - The element whose slot is read, `kv-select`'s own host.
 * @param name - The slot name.
 * @returns `true` when a child in that slot, or an element a forwarded slot carries, isn't `hidden`.
 * @example
 * ```ts
 * const hasActions = hasSlottedContent(this.el, 'select-header-actions');
 * ```
 */
export const hasSlottedContent = (host: HTMLElement, name: string): boolean => getSlottedElements(host, name).some(element => !(element as HTMLElement).hidden);
