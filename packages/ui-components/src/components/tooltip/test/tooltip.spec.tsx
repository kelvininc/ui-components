import { SpecPage } from '@stencil/core/internal';
import { KvTooltip } from '../tooltip';
import { newSpecPage } from '@stencil/core/testing';
import { KvPortal } from '../../portal/portal';
import { KvTooltipText } from '../../tooltip-text/tooltip-text';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Tooltip (unit tests)', () => {
	let page: SpecPage;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTooltip],
				html: `<kv-tooltip text="Tooltip"></kv-tooltip>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when has a position', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTooltip],
				html: `<kv-tooltip text="Tooltip" position="left"></kv-tooltip>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Tooltip (test ids)', () => {
	let page: SpecPage;

	/** Hovers the tooltip target so its text renders into the portal. */
	const openTooltip = async () => {
		page.root.shadowRoot.querySelector('#content').dispatchEvent(new Event('mouseover'));
		await page.waitForChanges();
	};

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTooltip, KvPortal, KvTooltipText],
				html: `<kv-tooltip text="Tooltip"><span>Content</span></kv-tooltip>`
			});
			await openTooltip();
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTooltip, KvPortal, KvTooltipText],
				html: `<kv-tooltip data-test-id="tooltip" text="Tooltip"><span>Content</span></kv-tooltip>`
			});
		});

		it('should not derive any id while the tooltip is hidden', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});

		describe('and the tooltip is shown', () => {
			beforeEach(async () => {
				await openTooltip();
			});

			it('should derive the content id on the tooltip text moved into the portal', () => {
				const content = queryTestId(page.body, 'tooltip-content');

				expect(content.tagName).toBe('KV-TOOLTIP-TEXT');
				expect(content.closest('#kv-portal')).not.toBeNull();
				expect(page.root.contains(content)).toBe(false);
			});

			describe('and the test id changes', () => {
				beforeEach(async () => {
					page.root.setAttribute('data-test-id', 'other');
					await page.waitForChanges();
				});

				it('should update the content id in the portal', () => {
					expect(getTestIds(page.body).sort()).toEqual(['other', 'other-content']);
				});
			});
		});
	});
});
