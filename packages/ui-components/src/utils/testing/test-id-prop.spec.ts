import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { KvWizardFooter } from '../../components/wizard-footer/wizard-footer';
import { TEST_ID_ATTRIBUTE } from '../test-id.helper';

const COMPONENTS_DIR = join(__dirname, '../../components');
const TEST_ID_PROP = /@Prop\(([^)]*)\)\s+testId\?:/g;

/**
 * Every component source file, with its path relative to the components folder.
 * @returns One entry per `.tsx` file directly inside a component folder.
 * @example
 * ```ts
 * getComponentSources().find(({ file }) => file === 'wizard/wizard.tsx');
 * ```
 */
const getComponentSources = (): Array<{ file: string; source: string }> =>
	readdirSync(COMPONENTS_DIR, { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.flatMap(directory =>
			readdirSync(join(COMPONENTS_DIR, directory.name))
				.filter(file => file.endsWith('.tsx'))
				.map(file => ({ file: `${directory.name}/${file}`, source: readFileSync(join(COMPONENTS_DIR, directory.name, file), 'utf8') }))
		);

describe('testId prop', () => {
	const declarations = getComponentSources().flatMap(({ file, source }) => Array.from(source.matchAll(TEST_ID_PROP), ([, options]) => ({ file, options })));

	it('should be declared by the components that derive test ids', () => {
		expect(declarations.length).toBeGreaterThan(0);
	});

	// Stencil only reads static literals in decorator options: `attribute: TEST_ID_ATTRIBUTE` would
	// silently map the prop to the default `test-id` attribute and no id would ever be derived.
	it.each(declarations.map(({ file, options }) => [file, options]))('should map to the data-test-id attribute literal in %s', (_, options) => {
		expect(options).toContain(`attribute: '${TEST_ID_ATTRIBUTE}'`);
	});

	it('should map to the data-test-id attribute in the compiled component metadata', () => {
		const { properties } = (KvWizardFooter as unknown as { COMPILER_META: { properties: Array<{ name: string; attribute: string }> } }).COMPILER_META;

		expect(properties.find(({ name }) => name === 'testId').attribute).toBe(TEST_ID_ATTRIBUTE);
	});
});
