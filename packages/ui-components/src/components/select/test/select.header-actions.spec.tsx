import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import { KvSelect } from '../select';
import { hasSlottedContent } from '../select.helper';

/** The row that holds the selection actions and the header actions slot, or `null` while `kv-select` doesn't draw it. */
const getActionsRow = (host: HTMLElement) => host.shadowRoot.querySelector('.footer-actions');

/** The header actions slot in `kv-select`'s shadow root, in the actions row or in its hidden stand-in. */
const getActionsSlot = (host: HTMLElement) => host.shadowRoot.querySelector('slot[name="select-header-actions"]');

describe('select header actions slot', () => {
	it('shows the actions row for slotted actions alone, with no built-in action on', async () => {
		const page = await newSpecPage({
			components: [KvSelect],
			template: () => (
				<kv-select>
					<button slot="select-header-actions">Clear option</button>
				</kv-select>
			)
		});

		expect(getActionsRow(page.root)).not.toBeNull();
		expect(getActionsRow(page.root).querySelector('slot[name="select-header-actions"]')).not.toBeNull();
	});

	it('shows no actions row when the slot is empty or its content hidden', async () => {
		const page = await newSpecPage({
			components: [KvSelect],
			template: () => (
				<kv-select>
					<button slot="select-header-actions" hidden>
						Clear option
					</button>
				</kv-select>
			)
		});

		expect(getActionsRow(page.root)).toBeNull();
	});

	it('keeps the slot in a hidden stand-in while there is no actions row', async () => {
		const page = await newSpecPage({ components: [KvSelect], template: () => <kv-select /> });

		expect(getActionsRow(page.root)).toBeNull();
		expect(getActionsSlot(page.root).parentElement.hasAttribute('hidden')).toBe(true);
	});

	it('redraws when content reaches or leaves the slot', async () => {
		const page = await newSpecPage({ components: [KvSelect], template: () => <kv-select /> });
		/** Changes the light DOM, then fires `slotchange` on the slot as the browser does: mock-doc assigns no slots and fires none. */
		const changeSlot = async (change: () => void) => {
			change();
			getActionsSlot(page.root).dispatchEvent(new Event('slotchange'));
			await page.waitForChanges();
		};
		const action = page.doc.createElement('button');
		action.setAttribute('slot', 'select-header-actions');

		await changeSlot(() => page.root.appendChild(action));
		expect(getActionsRow(page.root)).not.toBeNull();

		await changeSlot(() => action.remove());
		expect(getActionsRow(page.root)).toBeNull();
	});
});

describe('hasSlottedContent', () => {
	/** A stand-in for a light-DOM child, with only what `hasSlottedContent` reads. */
	const element = (attributes: { slot?: string; hidden?: boolean; tagName?: string; assigned?: Element[] }) =>
		({
			tagName: attributes.tagName ?? 'DIV',
			hidden: attributes.hidden ?? false,
			getAttribute: (name: string) => (name === 'slot' ? (attributes.slot ?? null) : null),
			assignedElements: () => attributes.assigned ?? []
		}) as unknown as HTMLElement;
	/** A stand-in for a host with the given children. */
	const host = (...children: HTMLElement[]) => ({ children }) as unknown as HTMLElement;

	it('reads what a forwarded slot carries, never the slot itself', () => {
		/** A forwarded `<slot>` in the `actions` slot that carries `assigned`. */
		const forwarded = (assigned: Element[]) => element({ slot: 'actions', tagName: 'SLOT', assigned });

		expect(hasSlottedContent(host(forwarded([])), 'actions')).toBe(false);
		expect(hasSlottedContent(host(forwarded([element({})])), 'actions')).toBe(true);
	});

	it('counts only the named slot, and no hidden content', () => {
		expect(hasSlottedContent(host(element({ slot: 'other' })), 'actions')).toBe(false);
		expect(hasSlottedContent(host(element({ slot: 'actions', hidden: true })), 'actions')).toBe(false);
		expect(hasSlottedContent(host(element({ slot: 'actions' })), 'actions')).toBe(true);
	});
});
