import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvModal } from '../modal';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('Modal (unit tests)', () => {
	let page: SpecPage;
	let comp: KvModal;

	describe('when using default props', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvModal],
				html: `<kv-modal></kv-modal>`
			});
			comp = page.rootInstance;
		});

		it('should match the snapshot', async () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the overlay to render', () => {
			expect(comp.showOverlay).toBe(true);
		});

		it('should set the close button to render', () => {
			expect(comp.showCloseButton).toBe(true);
		});
	});

	describe('when using a title', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvModal],
				html: `<kv-modal header-title="Hello World"></kv-modal>`
			});
			comp = page.rootInstance;
		});

		it('should match the snapshot', () => {
			expect(page.root).toMatchSnapshot();
		});

		it('should set the correct title', () => {
			expect(comp.headerTitle).toEqual('Hello World');
		});
	});
});

describe('Modal (test ids)', () => {
	let page: SpecPage;

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvModal],
				html: `<kv-modal header-title="Title"></kv-modal>`
			});
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvModal],
				html: `<kv-modal data-test-id="modal" header-title="Title"></kv-modal>`
			});
		});

		it('should derive the ids of its parts', () => {
			expect(getTestIds(page.root).sort()).toEqual(['modal-close', 'modal-content', 'modal-header', 'modal-overlay', 'modal-title'].sort());
		});

		it('should place the ids on the right elements', () => {
			expect(queryTestId(page.root, 'modal-close').classList.contains('close-button')).toBe(true);
			expect(queryTestId(page.root, 'modal-header').getAttribute('part')).toBe('topbar');
			expect(queryTestId(page.root, 'modal-title').classList.contains('title')).toBe(true);
			expect(queryTestId(page.root, 'modal-title').textContent).toBe('Title');
			expect(queryTestId(page.root, 'modal-content').getAttribute('part')).toBe('content');
			expect(queryTestId(page.root, 'modal-overlay').classList.contains('modal-overlay')).toBe(true);
		});

		it('should emit clickOverlay when the overlay is clicked', async () => {
			const spy = jest.fn();
			page.root.addEventListener('clickOverlay', spy);
			(queryTestId(page.root, 'modal-overlay') as HTMLElement).click();
			await page.waitForChanges();

			expect(spy).toHaveBeenCalled();
		});

		describe('and the test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should update the derived ids', () => {
				expect(getTestIds(page.root).sort()).toEqual(['other-close', 'other-content', 'other-header', 'other-overlay', 'other-title'].sort());
			});
		});
	});

	describe('when the host has a test id and hides the close button', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvModal],
				html: `<kv-modal data-test-id="modal" show-close-button="false"></kv-modal>`
			});
		});

		it('should not derive the close id', () => {
			expect(queryTestId(page.root, 'modal-close')).toBeUndefined();
		});
	});
});
