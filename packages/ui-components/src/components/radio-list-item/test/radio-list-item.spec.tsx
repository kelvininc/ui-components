import { SpecPage } from '@stencil/core/internal';
import { newSpecPage } from '@stencil/core/testing';
import { KvRadioListItem } from '../radio-list-item';
import { KvRadio } from '../../radio/radio';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('radio list item activation', () => {
	it('emits one selection for a bubbling mouse click', async () => {
		const page = await newSpecPage({ components: [KvRadioListItem], html: '<kv-radio-list-item option-id="telemetry" label="Telemetry" />' });
		const select = jest.fn();
		page.root.addEventListener('optionClick', select);
		const radio = page.root.shadowRoot.querySelector('kv-radio');
		radio.dispatchEvent(new CustomEvent('checkedChange', { detail: new MouseEvent('click'), bubbles: true }));
		radio.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(select).toHaveBeenCalledTimes(1);
		expect(select.mock.calls[0][0].detail).toBe('telemetry');
	});
});

describe('Radio List Item (unit tests)', () => {
	let page: SpecPage;

	describe('when passing required props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem],
				html: `<kv-radio-list-item option-id='k3s' label='K3S' />`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when passing required props and a description', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem],
				html: `<kv-radio-list-item option-id='k3s' label='K3S' description='Check the [documentation](https://docs.kelvininc.com/4.10.2/) here.' />`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when passing required props and `checked` true', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem],
				html: `<kv-radio-list-item option-id='k3s' label='K3S' checked=true />`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when passing required props and `disabled` true', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem],
				html: `<kv-radio-list-item option-id='k3s' label='K3S' disabled=true />`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('accessibility', () => {
		it('names its radio with the label and hides the visible copy from assistive tech', async () => {
			page = await newSpecPage({ components: [KvRadioListItem, KvRadio], html: '<kv-radio-list-item option-id="k3s" label="K3S"></kv-radio-list-item>' });
			const radio = page.root?.shadowRoot?.querySelector('kv-radio') as unknown as { accessibleLabel: string; skipTabStop: boolean };

			expect(radio.accessibleLabel).toBe('K3S');
			expect(radio.skipTabStop).toBe(false);
			expect(page.root?.shadowRoot?.querySelector('.label')?.getAttribute('aria-hidden')).toBe('true');
		});

		it('passes on whether Tab stops on it', async () => {
			page = await newSpecPage({ components: [KvRadioListItem, KvRadio], html: '<kv-radio-list-item option-id="k3s" label="K3S"></kv-radio-list-item>' });
			page.root!.skipTabStop = true;
			await page.waitForChanges();

			expect((page.root?.shadowRoot?.querySelector('kv-radio') as unknown as { skipTabStop: boolean }).skipTabStop).toBe(true);
		});

		it('leaves a slotted label readable when there is no label prop to name the radio', async () => {
			page = await newSpecPage({ components: [KvRadioListItem], html: '<kv-radio-list-item option-id="k3s"><span slot="label">K3S</span></kv-radio-list-item>' });

			expect(page.root?.shadowRoot?.querySelector('.label')?.hasAttribute('aria-hidden')).toBe(false);
		});
	});
});

describe('Radio List Item (test ids)', () => {
	let page: SpecPage;
	const description = 'See the [docs](https://docs.kelvininc.com/) and the [guide](https://docs.kelvininc.com/guide) here.';

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem, KvRadio],
				html: `<kv-radio-list-item option-id="k3s" label="K3S" description="${description}" />`
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvRadioListItem, KvRadio],
				html: `<kv-radio-list-item data-test-id="item" option-id="k3s" label="K3S" description="${description}" />`
			});
		});

		it('should derive the radio and link ids', () => {
			expect(getTestIds(page.root)).toEqual(['item-radio', 'item-radio-input', 'item-link-0', 'item-link-1']);
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'item-radio').tagName).toBe('KV-RADIO');
			expect(queryTestId(page.root, 'item-radio-input').classList.contains('radio-container')).toBe(true);
			expect(queryTestId(page.root, 'item-link-0').tagName).toBe('KV-LINK');
			expect(queryTestId(page.root, 'item-link-0').getAttribute('label')).toBe('docs');
			expect(queryTestId(page.root, 'item-link-1').getAttribute('label')).toBe('guide');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-radio', 'other-radio-input', 'other-link-0', 'other-link-1']);
			});
		});

		describe('and the test id is removed', () => {
			beforeEach(async () => {
				page.root.removeAttribute('data-test-id');
				await page.waitForChanges();
			});

			it('should remove the derived ids', () => {
				expect(getTestIds(page.root)).toEqual([]);
			});
		});

		describe('and the description changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('description', 'Only the [docs](https://docs.kelvininc.com/).');
				await page.waitForChanges();
			});

			it('should derive the ids of the new links', () => {
				expect(getTestIds(page.root)).toEqual(['item-radio', 'item-radio-input', 'item-link-0']);
			});
		});
	});
});
