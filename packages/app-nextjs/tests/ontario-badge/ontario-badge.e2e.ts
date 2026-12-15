import { test, expect } from '@playwright/test';
import { ariaAttributesOn, expectNoAxeViolations, serverRenderedOpeningTag } from '../axe-helpers';

// DS-3015: the accessible name is `accessible-label`, not an `aria-*` attribute, so axe has nothing to flag on the host.
test.describe('Ontario Badge - accessible label', () => {
	const badge = '#ontario-badge-accessible-label';

	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-badge');
		await page.waitForSelector(`${badge}.hydrated`);
	});

	test('should have the expected aria-label when the `accessibleLabel` prop is set', async ({ page }) => {
		await expect(page.locator(`${badge} span`)).toHaveAttribute(
			'aria-label',
			'This training is currently in progress.',
		);
	});

	test('should not have an aria-* attribute on the host', async ({ page }) => {
		expect(await ariaAttributesOn(page.locator(badge))).toEqual([]);
	});

	test('should have no axe violations', async ({ page }) => {
		await expectNoAxeViolations(page, 'ontario-badge');
	});
});

test.describe('Ontario Badge - accessible label in the server-rendered HTML', () => {
	test('writes accessible-label (not an aria-* attribute) on the host', async ({ request }) => {
		const hostTag = await serverRenderedOpeningTag(
			request,
			'/components/ontario-badge',
			'ontario-badge-accessible-label',
		);

		expect(hostTag).toContain('accessible-label="This training is currently in progress."');
		expect(hostTag).not.toMatch(/\saria-/);
	});
});
