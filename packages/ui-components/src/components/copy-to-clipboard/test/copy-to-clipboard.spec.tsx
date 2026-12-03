import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvCopyToClipboard } from '../copy-to-clipboard';
import { KvTooltip } from '../../tooltip/tooltip';
import { KvPortal } from '../../portal/portal';
import { KvTooltipText } from '../../tooltip-text/tooltip-text';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Copy To Clipboard (unit tests)', () => {
	let page: SpecPage;

	describe('when rendering', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvCopyToClipboard],
				html: `
					<kv-copy-to-clipboard copiable-text='https://kelvin.ai' tooltip-suffix='Link'>
						<span>Click me to copy the link</span>
					</kv-copy-to-clipboard>
				`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Copy To Clipboard (test ids)', () => {
	let page: SpecPage;

	const COMPONENTS = [KvCopyToClipboard, KvTooltip, KvPortal, KvTooltipText];
	/** Markup of a copy-to-clipboard, with extra host attributes such as a test id. */
	const HTML = (attributes = '') => `
		<kv-copy-to-clipboard ${attributes} copiable-text='https://kelvin.ai' tooltip-suffix='Link'>
			<span>Click me to copy the link</span>
		</kv-copy-to-clipboard>
	`;

	/** Hovers the copy target so its tooltip renders into the portal. */
	const openTooltip = async () => {
		const tooltip = page.root.shadowRoot.querySelector('kv-tooltip');
		tooltip.shadowRoot.querySelector('#content').dispatchEvent(new Event('mouseover'));
		await page.waitForChanges();
	};

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: COMPONENTS, html: HTML() });
			await openTooltip();
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: COMPONENTS, html: HTML('data-test-id="copy"') });
		});

		it('should derive the tooltip and icon ids', () => {
			expect(getTestIds(page.root)).toEqual(['copy-tooltip', 'copy-icon']);
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'copy-tooltip').tagName).toBe('KV-TOOLTIP');
			expect(queryTestId(page.root, 'copy-icon').classList.contains('state-icon')).toBe(true);
		});

		describe('and the tooltip is shown', () => {
			beforeEach(async () => {
				await openTooltip();
			});

			it('should chain the tooltip content id into the portal', () => {
				const content = queryTestId(page.body, 'copy-tooltip-content');

				expect(content.tagName).toBe('KV-TOOLTIP-TEXT');
				expect(content.closest('#kv-portal')).not.toBeNull();
				expect(page.root.contains(content)).toBe(false);
			});
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-tooltip', 'other-icon']);
			});
		});
	});
});
