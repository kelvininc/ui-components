import { Component, Fragment, Host, Prop, h } from '@stencil/core';
import { IDescriptionList, IDescriptionListItem, IDescriptionListItemToggletipConfig } from './description-list.types';
import { DEFAULT_ICON_TOGGLETIP_CONFIG, DEFAULT_TEXT_TOOLTIP_CONFIG } from './description-list.config';
import { getTooltipText } from './description-list.helper';
import { ComputePositionConfig } from '@floating-ui/dom';
import { CustomCssClass } from '../../types';
import { getClassMap } from '../../utils/css-class.helper';
import { buildTestId, getTestIdAttributes } from '../../utils/test-id.helper';

/**
 * @part row - The description list row element.
 */
@Component({
	tag: 'kv-description-list',
	styleUrl: 'description-list.scss',
	shadow: false
})
export class KvDescriptionList implements IDescriptionList {
	/** @inheritdoc */
	@Prop({ reflect: true }) items!: IDescriptionListItem[];
	/** @inheritdoc */
	@Prop({ reflect: true }) descriptionTooltipConfig?: Partial<ComputePositionConfig> = DEFAULT_TEXT_TOOLTIP_CONFIG;
	/** @inheritdoc */
	@Prop({ reflect: true }) iconToggletipConfig?: IDescriptionListItemToggletipConfig = DEFAULT_ICON_TOGGLETIP_CONFIG;
	/** @inheritdoc */
	@Prop({ reflect: true }) customClass?: CustomCssClass = '';
	/** (optional) Test id of the component, set with the `data-test-id` attribute. Internal elements get test ids derived from it; see `TEST_IDS.md`. */
	@Prop({ attribute: 'data-test-id' }) testId?: string;

	/**
	 * Renders an item's description: inside `kv-copy-to-clipboard` when the item has `copiableTextConfig`, otherwise as
	 * text with a tooltip, followed by a toggle tip icon when `popoverInfo.icon` is set. `itemTestId` is the row's test id,
	 * used to derive the `copy` and `tip` test ids.
	 *
	 * @returns The description content for the item's row.
	 */
	customRenderDescription({ description, popoverInfo, copiableTextConfig }: IDescriptionListItem, itemTestId?: string) {
		if (copiableTextConfig) {
			return (
				<kv-copy-to-clipboard {...copiableTextConfig} {...getTestIdAttributes(itemTestId, 'copy')}>
					{description}
				</kv-copy-to-clipboard>
			);
		}

		return (
			<Fragment>
				<kv-tooltip text={getTooltipText(popoverInfo)} options={this.descriptionTooltipConfig} customClass="description-list-tooltip-container">
					{description}
				</kv-tooltip>
				{popoverInfo?.icon && (
					<kv-toggle-tip
						text={popoverInfo.text}
						{...this.iconToggletipConfig}
						customClass="description-list-tooltip-container"
						{...getTestIdAttributes(itemTestId, 'tip')}
					>
						<kv-icon name={popoverInfo.icon} customClass="icon-16" slot="open-element-slot" />
					</kv-toggle-tip>
				)}
			</Fragment>
		);
	}

	/** Renders one row per item, each with its title and its description. */
	render() {
		return (
			<Host>
				<div
					class={{
						'description-list-container': true,
						...getClassMap(this.customClass)
					}}
				>
					{this.items?.map((item, index) => {
						const itemTestId = buildTestId(this.testId, 'item', index);

						return (
							<div class="row" part="row" {...getTestIdAttributes(this.testId, 'item', index)}>
								<div class="title" {...getTestIdAttributes(itemTestId, 'title')}>
									{item.title}
								</div>
								<div class="description" {...getTestIdAttributes(itemTestId, 'description')}>
									{this.customRenderDescription(item, itemTestId)}
								</div>
							</div>
						);
					})}
				</div>
			</Host>
		);
	}
}
