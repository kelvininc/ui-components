import { VNode, h } from '@stencil/core';
import { RenderItemFunc } from './virtualized-list.types';
import { TestIdAttributes } from '../../utils/test-id.helper';

/**
 * Builds the absolutely positioned wrapper for one virtualized list item and renders the item inside it.
 *
 * @param index - Index of the item, passed to `renderItem`.
 * @param key - Stencil key of the wrapper, normally from `getItemKey`.
 * @param height - Height of the wrapper in pixels.
 * @param top - Vertical offset of the wrapper in pixels, applied with a `translate` transform.
 * @param renderItem - Function that renders the item's content.
 * @param testIdAttributes - Test id attributes spread on the wrapper. Default: none.
 * @returns The wrapper element with the item's content.
 * @example
 * ```tsx
 * buildElement(2, 'item-2', 32, 64, index => <span>{index}</span>, getTestIdAttributes('list', 'item', 'item-2'));
 * ```
 */
export const buildElement = (index: number, key: string, height: number, top: number, renderItem: RenderItemFunc, testIdAttributes: TestIdAttributes = {}): VNode => {
	return (
		<div
			key={key}
			class="item"
			style={{
				transform: `translate(0px,${top}px)`,
				height: `${height}px`,
				width: '100%'
			}}
			{...testIdAttributes}
		>
			{renderItem(index)}
		</div>
	);
};
