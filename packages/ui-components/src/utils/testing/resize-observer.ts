/**
 * Installs a no-op global `ResizeObserver` when the test environment has none: mock-doc doesn't provide one and
 * `kv-virtualized-list` observes its container's size. Call it in a `beforeAll` of specs that render a virtualized
 * list, directly or through a select or dropdown.
 * @returns Nothing; it only defines `global.ResizeObserver` once.
 * @example
 * beforeAll(stubResizeObserver);
 */
export const stubResizeObserver = (): void => {
	global.ResizeObserver ??= jest.fn().mockImplementation(() => ({ observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() }));
};
