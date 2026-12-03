import { buildTestId, getAmbiguousTestIdKeys, getItemTestIdAttributes, getTestIdAttributes, slugifyTestIdKey, TEST_ID_ATTRIBUTE } from './test-id.helper';

describe('#slugifyTestIdKey', () => {
	it('should lowercase the key', () => {
		expect(slugifyTestIdKey('Option-A')).toBe('option-a');
	});

	it('should replace characters outside [a-z0-9-_.] with "-"', () => {
		expect(slugifyTestIdKey('Europe/Lisbon')).toBe('europe-lisbon');
		expect(slugifyTestIdKey('my key #1')).toBe('my-key--1');
	});

	it('should keep "-", "_" and "."', () => {
		expect(slugifyTestIdKey('a-b_c.d')).toBe('a-b_c.d');
	});

	it('should accept numbers', () => {
		expect(slugifyTestIdKey(2)).toBe('2');
	});
});

describe('#buildTestId', () => {
	it('should build "<hostId>-<part>"', () => {
		expect(buildTestId('wizard', 'footer')).toBe('wizard-footer');
	});

	it('should build "<hostId>-<part>-<key>" with a slugified key', () => {
		expect(buildTestId('dropdown', 'option', 'Option A')).toBe('dropdown-option-option-a');
	});

	it('should accept index 0 as key', () => {
		expect(buildTestId('step-bar', 'step', 0)).toBe('step-bar-step-0');
	});

	it('should keep the host id verbatim', () => {
		expect(buildTestId('E2E Wizard', 'footer')).toBe('E2E Wizard-footer');
	});

	it.each([undefined, null, '', '   '])('should return undefined when the host id is %p', hostId => {
		expect(buildTestId(hostId, 'footer')).toBeUndefined();
	});
});

describe('#getTestIdAttributes', () => {
	it('should return the data-test-id attribute', () => {
		expect(getTestIdAttributes('wizard', 'footer')).toEqual({ [TEST_ID_ATTRIBUTE]: 'wizard-footer' });
	});

	it('should return no attributes when the host id is empty', () => {
		expect(getTestIdAttributes(undefined, 'footer')).toEqual({});
	});
});

describe('#getItemTestIdAttributes', () => {
	it('should return the derived item id', () => {
		expect(getItemTestIdAttributes('dropdown', 'option', 'a')).toEqual({ [TEST_ID_ATTRIBUTE]: 'dropdown-option-a' });
	});

	it('should ignore unrelated custom attributes', () => {
		expect(getItemTestIdAttributes('dropdown', 'option', 'a', { 'data-foo': 'bar' })).toEqual({ [TEST_ID_ATTRIBUTE]: 'dropdown-option-a' });
	});

	it('should return no attributes when the item has an explicit test id', () => {
		expect(getItemTestIdAttributes('dropdown', 'option', 'a', { [TEST_ID_ATTRIBUTE]: 'explicit' })).toEqual({});
	});

	it('should return no attributes when the host id is empty', () => {
		expect(getItemTestIdAttributes(undefined, 'option', 'a')).toEqual({});
	});

	it('should return no attributes when the key is ambiguous', () => {
		expect(getItemTestIdAttributes('dropdown', 'option', 'Pump', undefined, new Set(['pump']))).toEqual({});
	});

	it('should return the derived item id when another key is ambiguous', () => {
		expect(getItemTestIdAttributes('dropdown', 'option', 'valve', undefined, new Set(['pump']))).toEqual({ [TEST_ID_ATTRIBUTE]: 'dropdown-option-valve' });
	});
});

describe('#getAmbiguousTestIdKeys', () => {
	it('should return the slugs shared by more than one key', () => {
		expect(getAmbiguousTestIdKeys(['Pump', 'pump', 'valve', 'a/b', 'a-b'])).toEqual(new Set(['pump', 'a-b']));
	});

	it('should return nothing when every key slugifies to a different value', () => {
		expect(getAmbiguousTestIdKeys(['pump', 'pump-checkbox', 0, 1])).toEqual(new Set());
	});
});
