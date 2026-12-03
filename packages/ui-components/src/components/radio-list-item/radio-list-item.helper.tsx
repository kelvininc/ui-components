import { JSX, h } from '@stencil/core';
import { LINK_MATCHER_REGEX } from './radio-list-item.config';
import { EAnchorTarget } from '../../types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * Turns a description into JSX, replacing each Markdown-style link (`[label](https://...)`) with a `kv-link`
 * that opens in a new tab. Text before, between and after the links is kept as plain strings, in order.
 *
 * @param description - The description text; only `http` and `https` links are converted.
 * @param testId - The radio list item's test id; link `n` (zero-based) gets the derived test id `<testId>-link-<n>`.
 * @returns The text and link elements in order, or `undefined` when the description is empty.
 * @example
 * ```tsx
 * buildDescription('See [the docs](https://docs.kelvininc.com) for details', 'option');
 * // ['See ', <kv-link label="the docs" href="https://docs.kelvininc.com" data-test-id="option-link-0" ... />, ' for details']
 * ```
 */
export const buildDescription = (description?: string, testId?: string): JSX.Element[] => {
	if (!description) return;

	const linkMatches = [...description.matchAll(LINK_MATCHER_REGEX)];
	const parsedJSX: JSX.Element[] = [];
	let curIdx = 0;

	for (const [linkIndex, match] of linkMatches.entries()) {
		const beforeLink = description.slice(curIdx, match.index);
		if (beforeLink.length > 0) {
			parsedJSX.push(beforeLink);
		}
		const [expression, label, href] = match;
		parsedJSX.push(<kv-link label={label} href={href} target={EAnchorTarget.NewTab} {...getTestIdAttributes(testId, 'link', linkIndex)} />);

		curIdx = match.index + expression.length;
	}

	const remainingText = description.slice(curIdx);
	if (remainingText.length > 0) {
		parsedJSX.push(remainingText);
	}

	return parsedJSX;
};
