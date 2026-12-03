import { Component, h, Prop, Host, Event, EventEmitter } from '@stencil/core';
import { IBreadcrumbItem, IBreadcrumbItemEvents } from '../breadcrumb-item/breadcrumb-item.types';
import { getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part item - The breadcrumb item.
 */
@Component({
	tag: 'kv-breadcrumb',
	shadow: true
})
export class KvBreadcrumb implements IBreadcrumbItemEvents {
	/** (required) List of breadcrumbs */
	@Prop({ reflect: true }) items: IBreadcrumbItem[] = [];
	/**
	 * (optional) Test id of the component. Set it with the `data-test-id` attribute on the host.
	 * Each breadcrumb item gets a derived test id (`<testId>-item-<index>`). See `TEST_IDS.md` for the list.
	 */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/** @inheritdoc */
	@Event() breadcrumbItemClick: EventEmitter<IBreadcrumbItem>;

	/** Renders a breadcrumb list with one item per entry in `items`; the last item is active unless an item sets `active` itself. */
	render() {
		return (
			<Host>
				<kv-breadcrumb-list>
					{this.items.map(({ active, ...otherProps }, index, array) => (
						<kv-breadcrumb-item active={active ?? index === array.length - 1} part="item" {...otherProps} {...getTestIdAttributes(this.testId, 'item', index)} />
					))}
				</kv-breadcrumb-list>
			</Host>
		);
	}
}
