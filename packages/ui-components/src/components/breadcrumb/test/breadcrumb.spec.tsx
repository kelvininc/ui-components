import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';
import { cloneDeep } from 'lodash-es';
import { KvBreadcrumb } from '../breadcrumb';
import { BREADCRUMBS_MOCK } from './breadcrumb.mock';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('KvBreadcrumb (unit tests)', () => {
	let page: SpecPage;
	let component: KvBreadcrumb;

	const breadCrumbMock = cloneDeep(BREADCRUMBS_MOCK);

	beforeEach(async () => {
		page = await newSpecPage({
			components: [KvBreadcrumb],
			template: () => <kv-breadcrumb items={breadCrumbMock}></kv-breadcrumb>
		});
		component = page.rootInstance;
	});

	describe('when the component renders', () => {
		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the correct component items', () => {
			expect(component.items).toEqual([
				{
					label: 'Homepage'
				},
				{
					label: 'Product'
				},
				{
					label: 'Contact Form'
				}
			]);
		});
	});
});

describe('KvBreadcrumb (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvBreadcrumb],
				template: () => <kv-breadcrumb items={cloneDeep(BREADCRUMBS_MOCK)}></kv-breadcrumb>
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvBreadcrumb],
				template: () => <kv-breadcrumb data-test-id="breadcrumb" items={cloneDeep(BREADCRUMBS_MOCK)}></kv-breadcrumb>
			});
		});

		it('should derive an id for each item by index', () => {
			expect(getTestIds(page.root)).toEqual(['breadcrumb-item-0', 'breadcrumb-item-1', 'breadcrumb-item-2']);
		});

		it('should place the ids on the breadcrumb item hosts', () => {
			const item = queryTestId(page.root, 'breadcrumb-item-1');

			expect(item.tagName).toBe('KV-BREADCRUMB-ITEM');
			expect(item.getAttribute('label')).toBe('Product');
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root)).toEqual(['other-item-0', 'other-item-1', 'other-item-2']);
			});
		});
	});
});
