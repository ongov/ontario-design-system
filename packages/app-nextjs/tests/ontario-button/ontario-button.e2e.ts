import { test, expect } from '@playwright/test';
import { ariaAttributesOn, expectNoAxeViolations, serverRenderedOpeningTag } from '../axe-helpers';

test.describe('Ontario Button', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	// Test for default rendering
	test('should display the primary button when the type is set to `primary`', async ({ page }) => {
		const primaryButton = await page.locator('#ontario-button-primary');
		await expect(primaryButton).toBeVisible();
		await expect(primaryButton).toHaveText('Primary Button');
		await expect(primaryButton.locator('button')).toHaveClass(/ontario-button--primary/);
	});

	test('should display the secondary button when the type is set to `secondary`', async ({ page }) => {
		const secondaryButton = await page.locator('#ontario-button-secondary');
		await expect(secondaryButton).toBeVisible();
		await expect(secondaryButton).toHaveText('Secondary Button');
		await expect(secondaryButton.locator('button')).toHaveClass(/ontario-button--secondary/);
	});

	test('should display the tertiary button when the type is set to `tertiary`', async ({ page }) => {
		const tertiaryButton = await page.locator('#ontario-button-tertiary');
		await expect(tertiaryButton).toBeVisible();
		await expect(tertiaryButton).toHaveText('Tertiary Button');
		await expect(tertiaryButton.locator('button')).toHaveClass(/ontario-button--tertiary/);
	});

	// Test for aria-attribute
	test('should have the expected aria-label when `accessibleLabel` prop is set', async ({ page }) => {
		const primaryButton = await page.locator('#ontario-button-primary');
		await expect(primaryButton.locator('button')).toHaveAttribute('aria-label', 'Click to perform primary action');
	});

	// Test for click event
	test('should trigger alert on button click', async ({ page }) => {
		page.once('dialog', async (dialog) => {
			expect(dialog.message()).toBe('Clicked!');
			await dialog.dismiss();
		});

		await page.click('#ontario-button-secondary');
	});

	// Test for keyboard interaction
	test('should trigger alert when Enter key is pressed on button', async ({ page }) => {
		page.once('dialog', async (dialog) => {
			expect(dialog.message()).toBe('Clicked!');
			await dialog.dismiss();
		});

		const button = page.locator('#ontario-button-secondary');
		await button.focus();
		await page.keyboard.press('Enter');
	});

	// Test for button with no onClick handler
	test('should not trigger alert if button has no onClick handler', async ({ page }) => {
		let triggered = false;

		page.once('dialog', () => {
			triggered = true;
		});

		await page.click('#ontario-button-tertiary'); // has no onClick
		expect(triggered).toBe(false);
	});

	// Tests for htmlType form integration
	test.describe('htmlType form integration', () => {
		test('should submit the form when htmlType is "submit"', async ({ page }) => {
			await expect(page.locator('#form-submitted-message')).not.toBeVisible();
			await page.click('#ontario-button-submit');
			await expect(page.locator('#form-submitted-message')).toBeVisible();
			await expect(page.locator('#form-submitted-message')).toHaveText('Form submitted!');
		});

		test('should reset form fields when htmlType is "reset"', async ({ page }) => {
			const input = page.locator('#form-input');
			await input.fill('test value');
			await expect(input).toHaveValue('test value');

			await page.click('#ontario-button-reset');
			await expect(input).toHaveValue('');
		});
	});
});

// DS-3015: the accessible name is `accessible-label`, not an `aria-*` attribute, so axe has nothing to flag on the host.
test.describe('Ontario Button - accessible label', () => {
	const iconOnlyButtons = [
		'#ontario-button-icon-only-primary',
		'#ontario-button-icon-only-secondary',
		'#ontario-button-icon-only-tertiary',
	];

	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
		await page.waitForSelector('#ontario-button-icon-only-primary.hydrated');
	});

	for (const selector of iconOnlyButtons) {
		test(`${selector} keeps its accessible name on the inner button`, async ({ page }) => {
			await expect(page.locator(`${selector} button`)).toHaveAttribute('aria-label', 'Open map');
		});

		test(`${selector} has no aria-* attribute on the host`, async ({ page }) => {
			expect(await ariaAttributesOn(page.locator(selector))).toEqual([]);
		});
	}

	test('icon-only buttons are found by their accessible name', async ({ page }) => {
		await expect(page.getByRole('button', { name: 'Open map' })).toHaveCount(iconOnlyButtons.length);
	});

	test('the icon-only link button is found by its accessible name', async ({ page }) => {
		await expect(page.getByRole('link', { name: 'Back to the icon-only buttons' })).toBeVisible();
		expect(await ariaAttributesOn(page.locator('#ontario-button-icon-only-link'))).toEqual([]);
	});

	test('has no axe violations on the buttons page', async ({ page }) => {
		await expectNoAxeViolations(page, 'ontario-button');
	});
});

// The raw server response is what a scanner sees before the components hydrate, so check it without running any script.
test.describe('Ontario Button - accessible label in the server-rendered HTML', () => {
	test('writes accessible-label (not an aria-* attribute) on the host', async ({ request }) => {
		const hostTag = await serverRenderedOpeningTag(
			request,
			'/components/ontario-button',
			'ontario-button-icon-only-primary',
		);

		expect(hostTag).toContain('accessible-label="Open map"');
		expect(hostTag).not.toMatch(/\saria-/);
	});
});
