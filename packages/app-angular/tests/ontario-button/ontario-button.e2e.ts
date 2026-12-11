import { test, expect } from '@playwright/test';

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

	// Tests for French labels
	test('should display French labels and aria-label text', async ({ page }) => {
		const primaryButton = page.locator('#ontario-button-french-primary');
		await expect(primaryButton).toHaveText('Bouton principal');
		await expect(primaryButton.locator('button')).toHaveAttribute(
			'aria-label',
			"Cliquez pour effectuer l'action principale",
		);
		await expect(page.locator('#ontario-button-french-secondary')).toHaveText('Bouton secondaire');
		await expect(page.locator('#ontario-button-french-tertiary')).toHaveText('Bouton tertiaire');
	});

	// Test for aria-attribute
	test('should have the expected aria-label when `aria-label-text` prop is set', async ({ page }) => {
		const primaryButton = await page.locator('#ontario-button-primary');
		await expect(primaryButton.locator('button')).toHaveAttribute('aria-label', 'Click to perform primary action');
	});

	// Test for click event
	test('should trigger alert on button click', async ({ page }) => {
		// Dismiss the dialog as soon as it opens so the triggering action isn't blocked
		const dialogMessage = page.waitForEvent('dialog').then(async (dialog) => {
			const message = dialog.message();
			await dialog.dismiss();
			return message;
		});

		await page.click('#ontario-button-secondary');

		expect(await dialogMessage).toBe('Clicked!');
	});

	// Test for keyboard interaction
	test('should trigger alert when Enter key is pressed on button', async ({ page }) => {
		// Dismiss the dialog as soon as it opens so the triggering action isn't blocked
		const dialogMessage = page.waitForEvent('dialog').then(async (dialog) => {
			const message = dialog.message();
			await dialog.dismiss();
			return message;
		});

		// Focus the inner native button, since the host element isn't focusable
		const button = page.locator('#ontario-button-secondary').locator('button');
		await button.focus();
		await page.keyboard.press('Enter');

		expect(await dialogMessage).toBe('Clicked!');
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
