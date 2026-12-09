import { isEmpty } from 'lodash-es';
import { EIconName, ISelectMultiOption, ISelectOption, ISelectSingleOptions } from '../../types';
import { HostAttributes } from '@stencil/core/internal';

export const getDropdownDisplayIcon = (selectedOption?: string, flattenOptions: Record<string, ISelectOption> = {}): EIconName | undefined => {
	if (!selectedOption || !flattenOptions[selectedOption]) {
		return;
	}

	const option = flattenOptions[selectedOption];
	return option.icon;
};

export const getDropdownCustomCss = (selectedOption?: string, flattenOptions: Record<string, ISelectOption> = {}): HostAttributes['style'] | undefined => {
	if (!selectedOption || !flattenOptions[selectedOption]) {
		return;
	}

	const option = flattenOptions[selectedOption];
	return option.customStyle;
};

/**
 * Converts single select options, nested ones included, to the options `kv-select-multi-options` lists for a single
 * select. Each keeps its other fields, `disabled` included. `togglable` is off, so it shows no checkbox, and
 * `selectable` is true unless the option sets `selectable: false` or has nested options.
 * @param options - The options to convert. Their keys are not kept: the result is keyed by each option's `value`.
 * @returns A new options record; the input is not changed. Options without nested ones get an empty `options`.
 * @example
 * ```ts
 * buildSingleSelectOptions({ group: { label: 'Group', value: 'group', options: { a: { label: 'A', value: 'a' } } } });
 * // { group: { label: 'Group', value: 'group', selectable: false, togglable: false,
 * //   options: { a: { label: 'A', value: 'a', selectable: true, togglable: false, options: {} } } } }
 * ```
 */
export const buildSingleSelectOptions = (options: ISelectSingleOptions = {}): Record<string, ISelectMultiOption> =>
	Object.values(options).reduce<Record<string, ISelectMultiOption>>((accumulator, option) => {
		accumulator[option.value] = {
			...option,
			selectable: option.selectable !== false && isEmpty(option.options),
			options: buildSingleSelectOptions(option.options),
			togglable: false
		};

		return accumulator;
	}, {});
