import { SpecPage } from '@stencil/core/internal';
import { KvTextField } from '../text-field';
import { KvTooltip } from '../../tooltip/tooltip';
import { newSpecPage } from '@stencil/core/testing';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Text Field (unit tests)', () => {
	let page: SpecPage;

	describe('when uses default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTextField],
				html: `<kv-text-field></kv-text-field>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('value prefix', () => {
		const render = async (attributes: string) => {
			page = await newSpecPage({
				components: [KvTextField, KvTooltip],
				html: `<kv-text-field value-prefix="Polling rate (in seconds):" ${attributes}></kv-text-field>`
			});

			return page.root?.shadowRoot?.querySelector('.value-prefix');
		};

		it('is shown beside a value', async () => {
			const prefix = await render('value="30"');

			expect(prefix?.textContent).toBe('Polling rate (in seconds):');
			// Inside a tooltip that opens only when the prefix is cut
			const tooltip = prefix?.closest('kv-tooltip');
			expect(tooltip?.getAttribute('text')).toBe('Polling rate (in seconds):');
			expect((tooltip as HTMLKvTooltipElement).truncate).toBe(true);
			expect(page.root?.shadowRoot?.querySelector('.left-slot-container')).toHaveClass('has-value-prefix');
		});

		it('is hidden while the field is empty, by default', async () => {
			expect(await render('')).toBeNull();
		});

		it('is shown while the field is empty with prefix-when-empty', async () => {
			const prefix = await render('prefix-when-empty placeholder="Mixed"');

			expect(prefix?.textContent).toBe('Polling rate (in seconds):');
			expect(page.root?.shadowRoot?.querySelector('input')?.getAttribute('placeholder')).toBe('Mixed');
		});
	});

	describe('when has a label', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTextField],
				html: `<kv-text-field label="Text Field"></kv-text-field>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when is disabled', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTextField],
				html: `<kv-text-field input-disabled></kv-text-field>`
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Text Field (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTextField],
				html: `<kv-text-field label="Name" action-icon="kv-close" help-text="Help"></kv-text-field>`
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvTextField],
				html: `<kv-text-field data-test-id="name" label="Name" action-icon="kv-close" help-text="Help"></kv-text-field>`
			});
		});

		it('should derive the ids of the label, native input, action icon and help text', () => {
			expect(getTestIds(page.root)).toEqual(['name-label', 'name-input', 'name-action', 'name-help-text']);
			expect(queryTestId(page.root, 'name-input').tagName).toBe('INPUT');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-label', 'other-input', 'other-action', 'other-help-text']);
			});
		});
	});
});
