import { isNil } from 'lodash-es';

/**
 * Attribute that carries a test id. Consumers set it on a component's host; components that
 * derive test ids stamp `<hostId>-<part>` (or `<hostId>-<part>-<key>`) on their internal elements.
 * See `TEST_IDS.md` for the convention and the full list of derived ids.
 */
export const TEST_ID_ATTRIBUTE = 'data-test-id';

/** The `data-test-id` attribute to spread on an element, or no attribute at all when there is no id. */
export type TestIdAttributes = Partial<Record<typeof TEST_ID_ATTRIBUTE, string>>;

const INVALID_KEY_CHARACTERS = /[^a-z0-9\-_.]/g;

/**
 * Whether a test id is missing: undefined, null, empty or only whitespace.
 * @param value - The test id to check.
 * @returns `true` when there is no usable id.
 * @example
 * isBlank('  '); // true
 */
const isBlank = (value?: string): boolean => isNil(value) || value.trim().length === 0;

/**
 * Lowercases a collection key and turns every character outside `[a-z0-9-_.]` into `-`, so any option
 * value, tab key or date can be part of a CSS attribute selector.
 * @param key - The item's stable key, or its 0-based index when it has none.
 * @returns The key as used in a derived test id.
 * @example
 * slugifyTestIdKey('Europe/Lisbon'); // 'europe-lisbon'
 */
export const slugifyTestIdKey = (key: string | number): string => `${key}`.toLowerCase().replace(INVALID_KEY_CHARACTERS, '-');

/**
 * Builds the derived test id `<hostId>-<part>`, or `<hostId>-<part>-<key>` for a collection item.
 * The host id is kept as the consumer wrote it; only the key is slugified.
 * @param hostId - The test id of the component's host; blank when the consumer set none.
 * @param part - The kebab-case role of the internal element, such as `footer-next` or `option`.
 * @param key - The item's stable key or 0-based index, for collection items only.
 * @returns The derived id, or `undefined` when the host has no test id.
 * @example
 * buildTestId('wizard', 'footer-next'); // 'wizard-footer-next'
 * buildTestId('asset', 'option', 'Pump A'); // 'asset-option-pump-a'
 */
export const buildTestId = (hostId: string | undefined, part: string, key?: string | number): string | undefined => {
	if (isBlank(hostId)) {
		return;
	}

	const testId = `${hostId}-${part}`;

	return isNil(key) ? testId : `${testId}-${slugifyTestIdKey(key)}`;
};

/**
 * Attributes to spread on an internal element, or on a child kv component's host, which then derives
 * its own ids from it.
 * @param hostId - The test id of the component's host; blank when the consumer set none.
 * @param part - The kebab-case role of the internal element.
 * @param key - The item's stable key or 0-based index, for collection items only.
 * @returns `{ 'data-test-id': id }`, or an empty object when the host has no test id, so nothing reaches the DOM.
 * @example
 * ```tsx
 * <kv-action-button-text text="Next" {...getTestIdAttributes(this.testId, 'next')} />
 * ```
 */
export const getTestIdAttributes = (hostId: string | undefined, part: string, key?: string | number): TestIdAttributes => {
	const testId = buildTestId(hostId, part, key);

	return isNil(testId) ? {} : { [TEST_ID_ATTRIBUTE]: testId };
};

/**
 * The slugified keys that more than one item of a collection shares, such as `Pump` and `pump`. A derived id can't
 * name one of those items without also naming the others, so they get none.
 * @param keys - The stable keys of every item in the collection, rendered or not.
 * @returns The shared slugs; empty when every key slugifies to a different value.
 * @example
 * getAmbiguousTestIdKeys(['Pump', 'pump', 'valve']); // a set holding only 'pump'
 */
export const getAmbiguousTestIdKeys = (keys: Iterable<string | number>): Set<string> => {
	const seen = new Set<string>();
	const ambiguous = new Set<string>();

	for (const key of keys) {
		const slug = slugifyTestIdKey(key);

		if (seen.has(slug)) {
			ambiguous.add(slug);
		}
		seen.add(slug);
	}

	return ambiguous;
};

/**
 * Same as `getTestIdAttributes`, for an item of a keyed collection. An explicit
 * `customAttributes['data-test-id']` wins: the item keeps it where it already lands and no derived id is added,
 * so an item never carries two ids. An item whose key shares its slug with another item's gets no derived id,
 * so no id ever names two items.
 * @param hostId - The test id of the component's host; blank when the consumer set none.
 * @param part - The kebab-case role of the item, such as `option` or `tab`.
 * @param key - The item's stable key.
 * @param customAttributes - The item's own custom attributes, if any.
 * @param ambiguousKeys - The collection's shared slugs, from `getAmbiguousTestIdKeys`.
 * @returns The derived id attribute, or an empty object when the item has its own id, its key is ambiguous or the
 * host has no id.
 * @example
 * ```tsx
 * <kv-tab-item {...getItemTestIdAttributes(this.testId, 'tab', tab.tabKey, tab.customAttributes, ambiguousKeys)} />
 * ```
 */
export const getItemTestIdAttributes = (
	hostId: string | undefined,
	part: string,
	key: string | number,
	customAttributes?: Record<string, string>,
	ambiguousKeys?: ReadonlySet<string>
): TestIdAttributes => {
	if (!isBlank(customAttributes?.[TEST_ID_ATTRIBUTE]) || ambiguousKeys?.has(slugifyTestIdKey(key))) {
		return {};
	}

	return getTestIdAttributes(hostId, part, key);
};
