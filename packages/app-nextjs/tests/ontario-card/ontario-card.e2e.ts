import { test, expect } from '@playwright/test';
import { ariaAttributesOn, expectNoAxeViolations, serverRenderedOpeningTag } from '../axe-helpers';

// `listitem` is disabled: the card renders its own `li`, and the `ul` comes from `ontario-card-collection`.
const disabledRules = ['listitem'];

// DS-3015: the accessible name is `accessible-label`, not an `aria-*` attribute, so axe has nothing to flag on the host.
test.describe('Ontario Card - accessible label', () => {
	const card = '#ontario-card-accessible-label';

	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-card');
		await page.waitForSelector(`${card}.hydrated`);
	});

	test('should use the `accessibleLabel` prop as the accessible name of the card link', async ({ page }) => {
		await expect(page.locator(`${card} a`)).toHaveAttribute('aria-label', 'Read more about the card topic');
		await expect(page.locator(card).getByRole('link', { name: 'Read more about the card topic' })).toBeVisible();
	});

	test('should not have an aria-* attribute on the host', async ({ page }) => {
		expect(await ariaAttributesOn(page.locator(card))).toEqual([]);
	});

	test('should have no axe violations', async ({ page }) => {
		await expectNoAxeViolations(page, card, disabledRules);
	});
});

test.describe('Ontario Card - accessible label in the server-rendered HTML', () => {
	test('writes accessible-label (not an aria-* attribute) on the host', async ({ request }) => {
		const hostTag = await serverRenderedOpeningTag(
			request,
			'/components/ontario-card',
			'ontario-card-accessible-label',
		);

		expect(hostTag).toContain('accessible-label="Read more about the card topic"');
		expect(hostTag).not.toMatch(/\saria-/);
	});
});
