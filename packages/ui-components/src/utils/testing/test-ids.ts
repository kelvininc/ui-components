import { isNil } from 'lodash-es';
import { TEST_ID_ATTRIBUTE } from '../test-id.helper';

/**
 * The element children of a node, with its open shadow root's children first.
 * @param node - The element, shadow root or document to read.
 * @returns The children to walk next.
 * @example
 * getChildren(page.root); // the shadow root's children, then the light DOM children
 */
const getChildren = (node: Element | ShadowRoot | Document): Element[] => {
	const children = Array.from(node.children ?? []);
	const shadowRoot = (node as Element).shadowRoot;

	return isNil(shadowRoot) ? children : [...Array.from(shadowRoot.children), ...children];
};

/**
 * Every element under `root`, excluding `root` itself, that carries a test id, walking into open shadow roots the way
 * Playwright's CSS engine does.
 * @param root - Where to start; pass `page.body` to include content moved into `kv-portal`.
 * @returns The elements in document order, shadow content before light DOM.
 * @example
 * queryAllWithTestId(page.body).length;
 */
export const queryAllWithTestId = (root: Element | ShadowRoot | Document): Element[] =>
	getChildren(root).flatMap(child => [...(child.hasAttribute(TEST_ID_ATTRIBUTE) ? [child] : []), ...queryAllWithTestId(child)]);

/**
 * The test ids under `root`, excluding `root` itself, walking into open shadow roots.
 * @param root - Where to start; pass `page.body` to include content moved into `kv-portal`.
 * @returns The ids in document order, shadow content before light DOM.
 * @example
 * expect(getTestIds(page.root)).toEqual(['wizard-header', 'wizard-content', 'wizard-footer']);
 */
export const getTestIds = (root: Element | ShadowRoot | Document): string[] => queryAllWithTestId(root).map(element => element.getAttribute(TEST_ID_ATTRIBUTE));

/**
 * The element under `root` with the given test id, walking into open shadow roots.
 * @param root - Where to start; pass `page.body` to include content moved into `kv-portal`.
 * @param testId - The exact test id to find.
 * @returns The first matching element, or `undefined` when there is none.
 * @example
 * queryTestId(page.root, 'wizard-footer-next').getAttribute('text'); // 'Next'
 */
export const queryTestId = (root: Element | ShadowRoot | Document, testId: string): Element | undefined =>
	queryAllWithTestId(root).find(element => element.getAttribute(TEST_ID_ATTRIBUTE) === testId);
