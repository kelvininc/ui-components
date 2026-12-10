import { Component, Host, Method, Prop, State, h } from '@stencil/core';
import { VNode, Watch } from '@stencil/core/internal';
import { clamp, debounce, isEmpty, throttle } from 'lodash-es';
import { buildElement } from './virtualized-list.helper';
import { IVirtualizedList, RenderItemFunc } from './virtualized-list.types';
import { getAmbiguousTestIdKeys, getItemTestIdAttributes } from '../../utils/test-id.helper';

/** Virtualized list of fixed-height items: only the items in the viewport, plus `overscanCount` on each side, are rendered. */
@Component({
	tag: 'kv-virtualized-list',
	styleUrl: 'virtualized-list.scss',
	shadow: true
})
export class KvVirtualizedList implements IVirtualizedList {
	/** @inheritdoc */
	@Prop({ reflect: true }) itemCount: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) itemHeight: number;
	/** @inheritdoc */
	@Prop({ reflect: true }) getItemKey: (index: number) => string;
	/** @inheritdoc */
	@Prop({ reflect: true }) renderItem: RenderItemFunc;
	/** @inheritdoc */
	@Prop({ reflect: true }) overscanCount: number = 5;
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	private containerElement: HTMLDivElement;

	/** Scroll an item into view without moving focus. The index is clamped to the list bounds. */
	@Method()
	async scrollToIndex(index: number): Promise<void> {
		if (!this.containerElement || this.itemCount <= 0 || !Number.isFinite(index)) return;

		const paddingTop = parseFloat(getComputedStyle(this.containerElement).paddingTop) || 0;
		const top = paddingTop + clamp(Math.trunc(index), 0, this.itemCount - 1) * this.itemHeight;
		const bottom = top + this.itemHeight;
		const viewportTop = this.containerElement.scrollTop;
		const viewportHeight = this.containerElement.clientHeight;
		if (top < viewportTop) {
			this.containerElement.scrollTop = top;
		} else if (bottom > viewportTop + viewportHeight) {
			this.containerElement.scrollTop = bottom - viewportHeight;
		}

		this.updateScrollTop();
		this.updateVisibleElements();
	}

	// create an Observer instance
	private resizeObserver = new ResizeObserver(() => this.debounceResize());

	@Watch('itemHeight')
	@Watch('itemCount')
	updateTotalHeight() {
		this.totalHeight = this.itemHeight * this.itemCount;
	}

	/**
	 * Marks the rows stale when the host id, the item count or an item callback changes; `componentWillRender` refreshes
	 * their test ids and rebuilds them. A new `renderItem` refreshes the ids too: the consumer can keep `getItemKey` while
	 * the items it reads change.
	 */
	@Watch('testId')
	@Watch('itemCount')
	@Watch('getItemKey')
	@Watch('renderItem')
	markTestIdsStale() {
		this.testIdsStale = true;
	}

	@State() totalHeight = 1;
	@State() scrollTop: number = 0;
	@State() elements: VNode[];

	/** The keys more than one item shares, which get no derived id; `undefined` when the host has no test id. */
	private ambiguousItemKeys?: ReadonlySet<string>;
	/** Whether the host id, item count or an item callback changed since the rows were last built. */
	private testIdsStale = true;

	/**
	 * Refreshes the ambiguous keys and rebuilds the rendered rows once per update that changed them. Doing it here rather
	 * than in the watchers waits for every prop of the same update, such as `itemCount` with a new `getItemKey`.
	 */
	componentWillRender() {
		if (!this.testIdsStale) return;

		this.testIdsStale = false;
		// Reading every key costs a pass over the list, so only do it when ids are derived at all
		this.ambiguousItemKeys = isEmpty(this.testId?.trim())
			? undefined
			: getAmbiguousTestIdKeys(Array.from({ length: this.itemCount ?? 0 }, (_, index) => this.getItemKey(index)));

		// The rows are first built after load; later ones are rebuilt so their content and ids follow the change
		if (this.elements !== undefined) {
			this.updateVisibleElements();
		}
	}

	componentDidLoad() {
		this.updateTotalHeight();
		this.updateVisibleElements();
	}

	componentDidRender() {
		if (!this.containerElement) return;

		// Only attach listeners if not already attached
		if (!this.containerElement.onscroll) {
			this.containerElement.addEventListener('scroll', this.throttledScroll);
		}

		// ResizeObserver will just ignore if already observing
		this.resizeObserver.observe(this.containerElement);
	}

	disconnectedCallback() {
		if (this.containerElement) {
			this.containerElement.removeEventListener('scroll', this.throttledScroll);
			this.resizeObserver.unobserve(this.containerElement);
		}
	}

	private debounceResize = debounce(() => this.updateVisibleElements(), 100);
	private throttledScroll = throttle(
		() => {
			this.updateScrollTop();
			this.updateVisibleElements();
		},
		16,
		{
			trailing: true
		}
	);

	private updateScrollTop = () => {
		this.scrollTop = this.containerElement?.scrollTop ?? 0;
	};

	private updateVisibleElements = () => {
		this.elements = this.getVisibleElements();
	};

	private getVisibleElements = (): VNode[] => {
		const containerHeight = this.containerElement?.clientHeight ?? 0;

		const elements: VNode[] = [];
		let accumulator = 0;
		const overscanHeight = this.overscanCount * this.itemHeight;
		for (let index = 0; index < this.itemCount; index++) {
			let itemkey = this.getItemKey(index);

			// Check if the item is above the viewport
			if (this.scrollTop - overscanHeight > accumulator + this.itemHeight) {
				accumulator += this.itemHeight;
				continue;
			}

			// Check if the item is below the viewport
			if (this.scrollTop + containerHeight + overscanHeight < accumulator) {
				break;
			}

			elements.push(
				buildElement(
					index,
					itemkey,
					this.itemHeight,
					accumulator,
					this.renderItem,
					getItemTestIdAttributes(this.testId, 'item', itemkey, undefined, this.ambiguousItemKeys)
				)
			);
			accumulator += this.itemHeight;
		}

		return elements;
	};

	render() {
		return (
			<Host>
				<div class="container" ref={el => (this.containerElement = el as HTMLDivElement)}>
					<div class="inner" style={{ height: `${this.totalHeight}px` }}>
						{this.elements}
					</div>
				</div>
			</Host>
		);
	}
}
