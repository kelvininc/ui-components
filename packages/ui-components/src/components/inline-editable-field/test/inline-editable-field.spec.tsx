import { newSpecPage, SpecPage } from '@stencil/core/testing';
import { KvInlineEditableField } from '../inline-editable-field';
import { KvActionButtonIcon } from '../../action-button-icon/action-button-icon';
import { KvActionButton } from '../../action-button/action-button';
import { ACTIVATION_MODIFIERS } from '../../action-button/test/action-button.mock';
import { getTestIds, queryTestId } from '../../../utils/testing/test-ids';

describe('KvInlineEditableField (unit tests)', () => {
	let page: SpecPage;
	let component: KvInlineEditableField;

	beforeEach(async () => {
		page = await newSpecPage({
			components: [KvInlineEditableField],
			html: `<kv-inline-editable-field><div><div></kv-inline-editable-field>`
		});
		component = page.rootInstance;
	});

	describe('on mouseenter the component', () => {
		beforeEach(() => {
			page.root.dispatchEvent(new MouseEvent('mouseenter'));
		});

		it('should change the isHovered to true', () => {
			expect(component.isHovering).toBe(true);
		});
	});

	describe('on mouseleave the component', () => {
		beforeEach(() => {
			page.root.dispatchEvent(new MouseEvent('mouseleave'));
		});

		it('should change the isHovered to false', () => {
			expect(component.isHovering).toBe(false);
		});
	});

	describe('while editing', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvInlineEditableField, KvActionButtonIcon, KvActionButton],
				html: '<kv-inline-editable-field value="Connection"><div>Connection</div></kv-inline-editable-field>'
			});
			component = page.rootInstance;
			(page.root.querySelector('.inline-editable-field-slot') as HTMLElement).innerText = 'Connection';
			component.handleFocus();
			await page.waitForChanges();
		});

		it('should name its discard and save actions', () => {
			const names = Array.from(page.root.querySelectorAll('kv-action-button-icon'), host =>
				host.shadowRoot?.querySelector('kv-action-button')?.shadowRoot?.querySelector('[part="button"]')?.getAttribute('aria-label')
			);

			expect(names).toEqual(['Discard changes', 'Save changes']);
		});

		it.each(ACTIVATION_MODIFIERS)('should leave %s + Enter to a page shortcut', modifier => {
			const save = jest.spyOn(component as unknown as { saveChanges: () => void }, 'saveChanges');
			component.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter', [modifier]: true }));

			expect(save).not.toHaveBeenCalled();
		});

		it('should honor an Enter that another control already handled', () => {
			const save = jest.spyOn(component as unknown as { saveChanges: () => void }, 'saveChanges');
			const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
			event.preventDefault();
			component.handleKeyDown(event);

			expect(save).not.toHaveBeenCalled();
		});

		describe('on a plain Enter', () => {
			/** The slotted element being edited. */
			const getSlot = () => page.root.querySelector('.inline-editable-field-slot') as HTMLElement;

			/** Types `text` into the field, presses Enter and returns the values it emitted. */
			const typeAndPressEnter = (text: string, init: KeyboardEventInit = {}) => {
				const edited = jest.spyOn(component.contentEdited, 'emit');
				getSlot().innerText = text;
				component.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...init }));
				return edited.mock.calls.map(([value]) => value);
			};

			it('should save a changed value', () => {
				expect(typeAndPressEnter('Connected')).toEqual(['Connected']);
			});

			it('should save from the numeric keypad', () => {
				expect(typeAndPressEnter('Connected', { code: 'NumpadEnter' })).toEqual(['Connected']);
			});

			it('should save a value at the maximum length', () => {
				page.root.maxLength = 9;
				expect(typeAndPressEnter('Connected')).toEqual(['Connected']);
			});

			it('should save on the Enter after a composition ended', () => {
				expect(typeAndPressEnter('接続', { isComposing: false, keyCode: 13 })).toEqual(['接続']);
			});

			it.each([
				['an unchanged value', 'Connection'],
				['an emptied value', '']
			])('should leave editing without saving %s', (_, text) => {
				const blur = jest.spyOn(getSlot(), 'blur');

				expect(typeAndPressEnter(text)).toEqual([]);
				expect(blur).toHaveBeenCalled();
			});
		});

		it.each([{ isComposing: true }, { keyCode: 229 }])('should leave an Enter confirming an IME composition (%p) to it', init => {
			const save = jest.spyOn(component as unknown as { saveChanges: () => void }, 'saveChanges');
			component.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter', ...init }));

			expect(save).not.toHaveBeenCalled();
		});

		it.each([{ isComposing: true }, { keyCode: 229 }])('should leave an Escape cancelling an IME composition (%p) to it', init => {
			const blur = jest.spyOn(page.root.querySelector('.inline-editable-field-slot') as HTMLElement, 'blur');
			component.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape', ...init }));

			expect(blur).not.toHaveBeenCalled();
		});
	});
});

describe('KvInlineEditableField (test ids)', () => {
	let page: SpecPage;

	/** The slotted element the field makes editable. */
	const getEditableElement = () => page.root.querySelector('span');

	/** Focuses the editable element so the field renders its confirm and cancel buttons. */
	const startEditing = async () => {
		getEditableElement().dispatchEvent(new Event('focus'));
		await page.waitForChanges();
	};

	describe('when the host has no test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvInlineEditableField],
				html: `<kv-inline-editable-field value="Name"><span>Name</span></kv-inline-editable-field>`
			});
			await startEditing();
		});

		it('should not add any test id', () => {
			expect(getTestIds(page.root)).toEqual([]);
		});
	});

	describe('when the host has a test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvInlineEditableField],
				html: `<kv-inline-editable-field data-test-id="name" value="Name"><span>Name</span></kv-inline-editable-field>`
			});
		});

		it('should derive the edit id on the slotted editable element', () => {
			expect(getTestIds(page.root)).toEqual(['name-edit']);
			expect(getEditableElement().getAttribute('data-test-id')).toBe('name-edit');
			expect(getEditableElement().getAttribute('contenteditable')).toBe('true');
		});

		describe('and it is being edited', () => {
			beforeEach(startEditing);

			it('should derive the cancel and confirm ids on the action buttons', () => {
				expect(getTestIds(page.root)).toEqual(['name-edit', 'name-cancel', 'name-confirm']);
				expect(queryTestId(page.root, 'name-cancel').tagName).toBe('KV-ACTION-BUTTON-ICON');
				expect(queryTestId(page.root, 'name-cancel').getAttribute('icon')).toBe('kv-close');
				expect(queryTestId(page.root, 'name-confirm').getAttribute('icon')).toBe('kv-done-all');
			});

			describe('and the test id changes', () => {
				beforeEach(async () => {
					page.root.setAttribute('data-test-id', 'other');
					await page.waitForChanges();
				});

				it('should update the derived ids', () => {
					expect(getTestIds(page.root)).toEqual(['other-edit', 'other-cancel', 'other-confirm']);
				});
			});

			describe('and the test id is removed', () => {
				beforeEach(async () => {
					page.root.removeAttribute('data-test-id');
					await page.waitForChanges();
				});

				it('should remove the derived ids', () => {
					expect(getTestIds(page.root)).toEqual([]);
					expect(getEditableElement().hasAttribute('data-test-id')).toBe(false);
				});
			});
		});

		describe('and it becomes disabled', () => {
			beforeEach(async () => {
				page.root.setAttribute('disabled', '');
				await page.waitForChanges();
			});

			it('should remove the edit id with the editable state', () => {
				expect(getEditableElement().hasAttribute('contenteditable')).toBe(false);
				expect(getTestIds(page.root)).toEqual([]);
			});

			describe('and enabled again', () => {
				beforeEach(async () => {
					page.root.removeAttribute('disabled');
					await page.waitForChanges();
				});

				it('should derive the edit id again', () => {
					expect(getTestIds(page.root)).toEqual(['name-edit']);
				});
			});
		});
	});

	describe('when the slotted element has its own test id', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvInlineEditableField],
				html: `<kv-inline-editable-field data-test-id="name" value="Name"><span data-test-id="explicit">Name</span></kv-inline-editable-field>`
			});
			await startEditing();
		});

		it('should keep the explicit id', () => {
			expect(getTestIds(page.root)).toEqual(['explicit', 'name-cancel', 'name-confirm']);
		});

		describe('and the host test id changes', () => {
			beforeEach(async () => {
				page.root.setAttribute('data-test-id', 'other');
				await page.waitForChanges();
			});

			it('should still keep the explicit id', () => {
				expect(getEditableElement().getAttribute('data-test-id')).toBe('explicit');
			});
		});

		describe('and the host test id is removed', () => {
			beforeEach(async () => {
				page.root.removeAttribute('data-test-id');
				await page.waitForChanges();
			});

			it('should still keep the explicit id', () => {
				expect(getTestIds(page.root)).toEqual(['explicit']);
			});
		});

		describe('and it becomes disabled', () => {
			beforeEach(async () => {
				page.root.setAttribute('disabled', '');
				await page.waitForChanges();
			});

			it('should still keep the explicit id', () => {
				expect(getEditableElement().getAttribute('data-test-id')).toBe('explicit');
			});
		});
	});

	describe('when the host test id is set after load', () => {
		beforeEach(async () => {
			page = await newSpecPage({
				components: [KvInlineEditableField],
				html: `<kv-inline-editable-field value="Name"><span>Name</span></kv-inline-editable-field>`
			});
			page.root.setAttribute('data-test-id', 'late');
			await page.waitForChanges();
		});

		it('should derive the edit id', () => {
			expect(getTestIds(page.root)).toEqual(['late-edit']);
		});
	});
});
