import { SpecPage } from '@stencil/core/internal';
import { KvToggleTip } from '../toggle-tip';
import { newSpecPage } from '@stencil/core/testing';
import { KvPortal } from '../../portal/portal';
import { KvTooltipText } from '../../tooltip-text/tooltip-text';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Toggle Tip (unit tests)', () => {
	let page: SpecPage;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleTip],
				html: `<kv-toggle-tip text="Toggle tip"><kv-icon slot="open-element-slot" name="kv-logo-kelvin"/></kv-toggle-tip>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when has a position', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvToggleTip],
				html: `<kv-toggle-tip text="Toggle tip" position="left"><kv-icon slot="open-element-slot" name="kv-logo-kelvin"/></kv-toggle-tip>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Toggle Tip (test ids)', () => {
	let page: SpecPage;

	/** Markup of an open toggle tip, with extra host attributes such as a test id. */
	const HTML = (attributes = '') =>
		`<kv-toggle-tip ${attributes} text="Toggle tip" is-open><span slot="open-element-slot">Open</span><div slot="content-slot">Content</div></kv-toggle-tip>`;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvToggleTip, KvPortal, KvTooltipText], html: HTML() });
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({ components: [KvToggleTip, KvPortal, KvTooltipText], html: HTML('data-test-id="tip"') });
		});

		it('should derive the trigger id on the open element container', () => {
			const trigger = queryTestId(page.root, 'tip-trigger');

			expect(trigger.classList.contains('toggle-tip-open-element-container')).toBe(true);
		});

		it('should derive the content id on the tooltip text moved into the portal', () => {
			const content = queryTestId(page.body, 'tip-content');

			expect(content.tagName).toBe('KV-TOOLTIP-TEXT');
			expect(content.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(content)).toBe(false);
		});

		it('should derive exactly the trigger and content ids', () => {
			expect(getTestIds(page.body).sort()).toEqual(['tip', 'tip-content', 'tip-trigger']);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the trigger and content ids', () => {
				expect(getTestIds(page.body).sort()).toEqual(['other', 'other-content', 'other-trigger']);
			});
		});
	});
});
