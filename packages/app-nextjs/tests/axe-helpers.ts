import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Asserts that axe reports no violations for the elements matching `selector`.
 *
 * `disableRules` is for known, unrelated issues in a component under test (e.g. `listitem` for `ontario-card`, which
 * renders its own `li` and gets its `ul` from `ontario-card-collection`).
 */
export const expectNoAxeViolations = async (page: Page, selector: string, disableRules: string[] = []) => {
	const results = await new AxeBuilder({ page }).include(selector).disableRules(disableRules).analyze();

	expect(results.violations).toEqual([]);
};

/**
 * The names of the `aria-*` attributes on the host element.
 *
 * A made-up `aria-*` attribute on a component host (such as the old `aria-label-text`) is reported by axe as a critical
 * `aria-valid-attr` violation, so component hosts should not carry any `aria-*` attribute of their own.
 */
export const ariaAttributesOn = (locator: Locator): Promise<string[]> =>
	locator.evaluate((element) =>
		Array.from(element.attributes)
			.map((attribute) => attribute.name)
			.filter((name) => name.startsWith('aria-')),
	);

/**
 * The opening tag of the element with the given `id` in the raw, server-rendered HTML of `path`.
 *
 * The response is read before any script runs, which is what a scanner sees before the components hydrate.
 */
export const serverRenderedOpeningTag = async (
	request: APIRequestContext,
	path: string,
	id: string,
): Promise<string> => {
	const response = await request.get(path);
	expect(response.ok()).toBe(true);

	const match = (await response.text()).match(new RegExp(`<[a-z][a-z0-9-]*\\s[^>]*\\bid="${id}"[^>]*>`));
	expect(match, `an element with id "${id}" in the server-rendered HTML`).not.toBeNull();
	return match![0];
};
