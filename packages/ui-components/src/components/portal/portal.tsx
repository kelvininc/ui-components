import { arrow, autoUpdate, computePosition, ComputePositionConfig, hide, offset, shift } from '@floating-ui/dom';
import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { IPortal, IPortalEvents } from './portal.types';
import { isNil } from 'lodash-es';
import { DEFAULT_OFFSET, DEFAULT_SHIFT_CONFIG, getArrowElementPositionConfig, OFFSET_WITH_ARROW, PORTAL_Z_INDEX } from './portal.config';
import { mergeComputePositionConfigs } from '../../utils/floating-ui.helper';

/** Moves slotted content to the document body and positions it relative to its reference element. */
@Component({
	tag: 'kv-portal',
	styleUrl: 'portal.scss',
	shadow: true
})
export class KvPortal implements IPortal, IPortalEvents {
	/** @inheritdoc */
	@Prop() portalId = 'kv-portal';
	/** @inheritdoc */
	@Prop() reference: HTMLElement;
	/** @inheritdoc */
	@Prop() options: ComputePositionConfig;
	/** @inheritdoc */
	@Prop() show = false;
	/** @inheritdoc */
	@Prop() autoUpdate: boolean = true;
	/** @inheritdoc */
	@Prop() animated: boolean = false;
	/** @inheritdoc */
	@Prop() withArrow: boolean = false;
	/** @inheritdoc */
	@Prop() delay?: number = 0;
	/** @inheritdoc */
	@Prop({ reflect: false }) zIndex = PORTAL_Z_INDEX.show;

	/** @inheritdoc */
	@Event() elementAppend: EventEmitter<HTMLElement>;

	/** The Host's element reference */
	@Element() element: HTMLKvPortalElement;

	@State() visible: boolean = false;

	@Watch('show')
	showWatch(newValue: boolean) {
		if (newValue) {
			this.showPortalContent();
		} else {
			this.hidePortalContent();
		}
	}

	@Watch('reference')
	referenceWatch() {
		if (this.show) {
			this.showPortalContent();
		}
	}

	private portal: HTMLElement;
	private timeoutId: number;
	private closeAutoUpdate: () => void;

	private getClosestThemedAncestor(): Element | null {
		let current: Element | null = this.element;
		while (current) {
			const themed = current.closest('[data-theme]');
			if (themed) return themed;
			const root = current.getRootNode();
			current = root instanceof ShadowRoot ? root.host : null;
		}
		return null;
	}

	private createPortal() {
		this.portal = document.createElement('div');
		this.portal.setAttribute('id', this.portalId);
		this.portal.style.zIndex = `${PORTAL_Z_INDEX.hidden}`;
		this.portal.style.position = 'absolute';

		// Inherit data-theme from nearest themed ancestor so portal
		// content resolves the correct design token values.
		// Traverse shadow DOM boundaries since the portal may be
		// rendered inside another component's shadow tree (e.g. tooltip).
		const themedAncestor = this.getClosestThemedAncestor();
		const theme = themedAncestor?.getAttribute('data-theme');
		if (theme) {
			this.portal.setAttribute('data-theme', theme);
		}

		document.body.prepend(this.portal);
	}

	private moveElementToPortal() {
		this.portal.appendChild(this.element);
		this.elementAppend.emit(this.element);
	}

	/**
	 * Resolves the z-index to write to the portal element.
	 *
	 * `zIndex` is not guaranteed to hold a number by the time it reaches the DOM:
	 * the React wrapper assigns every prop with `node[name] = newProps[name]`, so a
	 * consumer passing `undefined` overwrites this component's `@Prop` default. The
	 * old code wrote `${this.zIndex}` straight through, and `${undefined}` is the
	 * string "undefined" — invalid CSS, silently discarded by the browser. The
	 * portal then kept the `-1` that `createPortal()` sets, leaving its content
	 * correctly positioned but rendered behind the whole page with nothing logged.
	 */
	private getZIndex = (): number => {
		const zIndex = typeof this.zIndex === 'number' ? this.zIndex : Number.parseFloat(this.zIndex);

		return Number.isFinite(zIndex) ? zIndex : PORTAL_Z_INDEX.show;
	};

	private getPortalArrowElement = (): HTMLElement | null => {
		return this.element.shadowRoot.querySelector('#portal-arrow') as HTMLElement | null;
	};

	private getMiddlewareConfig = () => {
		const arrowElement = this.getPortalArrowElement();

		const offSet = this.withArrow ? OFFSET_WITH_ARROW : DEFAULT_OFFSET;
		const middleware = [offset(offSet), shift(DEFAULT_SHIFT_CONFIG)];
		if (this.withArrow) middleware.push(arrow({ element: arrowElement, padding: 5 }));

		middleware.push(hide({ padding: 15 }));
		return middleware;
	};

	private getOptions = (): Partial<ComputePositionConfig> => {
		const middleware = this.getMiddlewareConfig();

		return mergeComputePositionConfigs({ middleware }, this.options);
	};

	private updatePosition() {
		computePosition(this.reference, this.portal, this.getOptions()).then(({ x, y, placement, middlewareData }) => {
			if (this.autoUpdate) {
				const { referenceHidden } = middlewareData.hide;
				if (this.show) {
					this.visible = !referenceHidden;
					this.portal.style.zIndex = referenceHidden ? `${PORTAL_Z_INDEX.hidden}` : `${this.getZIndex()}`;
				}
			}

			Object.assign(this.portal.style, {
				left: `${x}px`,
				top: `${y}px`
			});

			if (this.withArrow) {
				const { x: arrowX, y: arrowY } = middlewareData.arrow;
				Object.assign(this.getPortalArrowElement().style, {
					...getArrowElementPositionConfig(arrowX, arrowY, placement)
				});
			}
		});
	}

	private calculatePosition() {
		if (!this.reference || !this.portal) {
			return;
		}

		if (this.autoUpdate) {
			this.closeAutoUpdate = autoUpdate(this.reference, this.portal, () => this.updatePosition());
		} else {
			this.updatePosition();
		}
	}

	/** Keeps the unpositioned portal behind its trigger during the delay so it cannot interrupt hover. */
	private showPortalContent() {
		if (!this.portal) return;

		// A new reference can request another opening before the first delay expires.
		window.clearTimeout(this.timeoutId);

		/** Raises and positions the portal when its content becomes visible. */
		const reveal = () => {
			this.timeoutId = undefined;
			this.portal.style.zIndex = `${this.getZIndex()}`;
			this.visible = true;
			this.calculatePosition();
		};

		if (this.delay) {
			this.timeoutId = window.setTimeout(reveal, this.delay);
		} else {
			reveal();
		}
	}

	private hidePortalContent() {
		this.visible = false;
		this.portal.style.zIndex = `${PORTAL_Z_INDEX.hidden}`;
		if (this.timeoutId) {
			window.clearTimeout(this.timeoutId);
			this.timeoutId = undefined;
		}
		if (!isNil(this.closeAutoUpdate)) {
			this.closeAutoUpdate();
		}
	}

	componentWillLoad() {
		this.createPortal();
	}

	componentDidLoad() {
		this.moveElementToPortal();

		if (this.show) {
			this.showPortalContent();
		}
	}

	disconnectedCallback() {
		// Stencil also calls this when the element is only moved: into the portal as it loads, and along with the
		// list of a dropdown it is inside of, which may move to the body before or after this one has loaded. So
		// the element is checked after the move: a browser has already reinserted it by now, but Stencil's
		// mock-doc only reinserts it once this callback returns.
		queueMicrotask(() => {
			if (this.element.isConnected) {
				return;
			}

			// The portal is being removed for good. Tear down the floating-ui autoUpdate
			// loop and any pending delay timeout here too — otherwise a portal that is
			// unmounted directly, e.g. a conditionally-rendered kv-tooltip that removes
			// <kv-portal> instead of toggling `show` to false, never runs
			// hidePortalContent() and leaks autoUpdate's scroll/resize listeners +
			// observers, which retain the detached reference/portal nodes.
			if (this.timeoutId) {
				window.clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			if (!isNil(this.closeAutoUpdate)) {
				this.closeAutoUpdate();
				this.closeAutoUpdate = undefined;
			}
			// Unless it is gone already, as when mock-doc empties the body to reset its document between tests
			if (this.portal && document.body.contains(this.portal)) {
				this.portal.remove();
			}
		});
	}

	render() {
		return (
			<Host>
				<div class={{ 'portal-container': true, 'portal-container--animated': this.animated, 'portal-container--visible': this.visible }}>
					<slot />
					{this.withArrow && <div id="portal-arrow" class="portal-arrow"></div>}
				</div>
			</Host>
		);
	}
}
