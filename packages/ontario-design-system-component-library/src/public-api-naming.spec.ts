import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Public props become HTML attributes on the host element. Anything starting with `aria-` is treated by accessibility
 * scanners as an official ARIA attribute, so a made-up one (such as the old `aria-label-text`) is reported as a critical
 * `aria-valid-attr` violation on every page that uses it (DS-3015).
 *
 * A consumer-supplied accessible name is called `accessibleLabel` (`accessible-label`) instead.
 */
const componentsDirectory = join(__dirname, 'components');

const componentSourceFiles = (readdirSync(componentsDirectory, { recursive: true }) as string[])
	.filter((file) => file.endsWith('.tsx') && !file.includes('test'))
	.map((file) => ({ file, source: readFileSync(join(componentsDirectory, file), 'utf8') }));

describe('public API naming', () => {
	it('scans the component sources', () => {
		expect(componentSourceFiles.length).toBeGreaterThan(50);
	});

	it('does not expose a @Prop whose name starts with "aria" unless it is marked @deprecated', () => {
		const offenders = componentSourceFiles.flatMap(({ file, source }) =>
			[...source.matchAll(/(\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*)?@Prop\([^)]*\)\s+(aria[A-Z]\w*)/g)]
				.filter((match) => !match[1]?.includes('@deprecated'))
				.map((match) => `${file}: ${match[2]}`),
		);

		expect(offenders).toEqual([]);
	});

	it('does not give a @Prop an attribute name that starts with "aria-"', () => {
		const offenders = componentSourceFiles.flatMap(({ file, source }) =>
			[...source.matchAll(/@Prop\(\{[^}]*attribute:\s*['"](aria-[^'"]*)['"]/g)].map((match) => `${file}: ${match[1]}`),
		);

		expect(offenders).toEqual([]);
	});
});
