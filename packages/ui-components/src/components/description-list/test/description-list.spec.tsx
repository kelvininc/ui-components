import { h } from '@stencil/core';
import { SpecPage, newSpecPage } from '@stencil/core/testing';
import { KvDescriptionList } from '../description-list';
import { DEFAULT_CONFIG, WITH_ICON_TOOLTIP, WITH_TEXT_TOOLTIP } from './description-list.mock';
import { KvCopyToClipboard } from '../../copy-to-clipboard/copy-to-clipboard';
import { KvToggleTip } from '../../toggle-tip/toggle-tip';
import { KvTooltip } from '../../tooltip/tooltip';
import { KvPortal } from '../../portal/portal';
import { KvTooltipText } from '../../tooltip-text/tooltip-text';
import { EIconName } from '../../../types';
import { IDescriptionListItem } from '../description-list.types';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Description List (unit tests)', () => {
	let page: SpecPage;

	describe('when rendering with required item props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvDescriptionList],
				template: () => <kv-description-list items={DEFAULT_CONFIG} />
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when rendering with an item with text tooltip', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvDescriptionList],
				template: () => <kv-description-list items={WITH_TEXT_TOOLTIP} />
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});

	describe('when rendering with an item with icon tooltip', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvDescriptionList],
				template: () => <kv-description-list items={WITH_ICON_TOOLTIP} />
			});
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});
	});
});

describe('Description List (test ids)', () => {
	let page: SpecPage;

	const COMPONENTS = [KvDescriptionList, KvCopyToClipboard, KvToggleTip, KvTooltip, KvPortal, KvTooltipText];
	const MIXED_ITEMS: IDescriptionListItem[] = [
		{
			title: 'Name ID',
			description: 'cluster-a-brownie',
			copiableTextConfig: { copiableText: 'cluster-a-brownie' }
		},
		{
			title: 'Kubernetes Version',
			description: '1.20.5',
			popoverInfo: { text: 'This version cannot be changed', icon: EIconName.Info }
		},
		{
			title: 'Kelvin Version',
			description: '4.2.4'
		}
	];

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-description-list items={MIXED_ITEMS} />
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.body)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvDescriptionList],
				template: () => <kv-description-list data-test-id="details" items={DEFAULT_CONFIG} />
			});
		});

		it('should derive the row, title and description ids of each item by index', () => {
			expect(getTestIds(page.root)).toEqual([
				'details-item-0',
				'details-item-0-title',
				'details-item-0-description',
				'details-item-1',
				'details-item-1-title',
				'details-item-1-description',
				'details-item-2',
				'details-item-2-title',
				'details-item-2-description'
			]);
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'details-item-1').classList.contains('row')).toBe(true);
			expect(queryTestId(page.root, 'details-item-1-title').classList.contains('title')).toBe(true);
			expect(queryTestId(page.root, 'details-item-1-title').textContent).toBe('Kubernetes Version');
			expect(queryTestId(page.root, 'details-item-1-description').classList.contains('description')).toBe(true);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual([
					'other-item-0',
					'other-item-0-title',
					'other-item-0-description',
					'other-item-1',
					'other-item-1-title',
					'other-item-1-description',
					'other-item-2',
					'other-item-2-title',
					'other-item-2-description'
				]);
			});
		});
	});

	describe('when the host has a test id and the items are copiable or have a toggle tip', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: COMPONENTS,
				template: () => <kv-description-list data-test-id="details" items={MIXED_ITEMS} />
			});
		});

		it('should chain the copy and tip ids to the child components', () => {
			expect(getTestIds(page.body).sort()).toEqual([
				'details',
				'details-item-0',
				'details-item-0-copy',
				'details-item-0-copy-icon',
				'details-item-0-copy-tooltip',
				'details-item-0-description',
				'details-item-0-title',
				'details-item-1',
				'details-item-1-description',
				'details-item-1-tip',
				'details-item-1-tip-content',
				'details-item-1-tip-trigger',
				'details-item-1-title',
				'details-item-2',
				'details-item-2-description',
				'details-item-2-title'
			]);
		});

		it('should place the chained ids on the child components', () => {
			expect(queryTestId(page.root, 'details-item-0-copy').tagName).toBe('KV-COPY-TO-CLIPBOARD');
			expect(queryTestId(page.root, 'details-item-1-tip').tagName).toBe('KV-TOGGLE-TIP');
		});

		it('should keep the toggle tip content in the portal', () => {
			const content = queryTestId(page.body, 'details-item-1-tip-content');

			expect(content.tagName).toBe('KV-TOOLTIP-TEXT');
			expect(content.closest('#kv-portal')).not.toBeNull();
			expect(page.root.contains(content)).toBe(false);
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the chained ids', () => {
				const testIds = getTestIds(page.body);

				expect(testIds).toEqual(
					expect.arrayContaining(['other-item-0-copy', 'other-item-0-copy-icon', 'other-item-1-tip', 'other-item-1-tip-trigger', 'other-item-1-tip-content'])
				);
				expect(testIds.filter(testId => testId.startsWith('details'))).toEqual([]);
			});
		});
	});
});
