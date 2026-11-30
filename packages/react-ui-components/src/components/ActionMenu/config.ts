import { EIconName, ETooltipPosition } from '@kelvininc/ui-components';
import type { IActionMenuItem } from './types';

// How long focus keeps being retried while the trigger or the menu becomes visible
export const FOCUS_WAIT_MS = 1000;
export const DEFAULT_ACTION_MENU_ICON = EIconName.More;
export const NO_ACTIONS: readonly IActionMenuItem[] = Object.freeze([]);
export const MENU_NAVIGATION_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
/** Where an action's tooltip may open: beside the menu, on the side with more room, so it never covers another action */
export const ITEM_TOOLTIP_POSITIONS = [ETooltipPosition.Left, ETooltipPosition.Right];
/**
 * Positions an action's tooltip in document coordinates, which is what the body portal that `kv-tooltip` renders
 * into uses. The tooltip's own default asks for viewport coordinates, which moves it off the action in a scrolled page.
 */
export const ITEM_TOOLTIP_OPTIONS = { strategy: 'absolute' } as const;
