import { test, expect, Locator, Page } from '@playwright/test';

// Padding keeps the focus ring, which is drawn outside the button's bounds, inside the screenshot.
const FOCUS_RING_PADDING = 8;

const expectPaddedScreenshot = async (page: Page, host: Locator) => {
	const box = await host.boundingBox();
	if (!box) {
		throw new Error('Unable to measure the button for the focus state screenshot.');
	}

	await expect(page).toHaveScreenshot({
		animations: 'disabled',
		caret: 'hide',
		clip: {
			x: Math.max(box.x - FOCUS_RING_PADDING, 0),
			y: Math.max(box.y - FOCUS_RING_PADDING, 0),
			width: box.width + FOCUS_RING_PADDING * 2,
			height: box.height + FOCUS_RING_PADDING * 2,
		},
	});
};

test.describe('Ontario Button - default states', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	test('primary button - default state', async ({ page }) => {
		const primaryButton = page.locator('#ontario-button-primary');
		await expect(primaryButton).toHaveScreenshot();
	});

	test('secondary button - default state', async ({ page }) => {
		const secondaryButton = page.locator('#ontario-button-secondary');
		await expect(secondaryButton).toHaveScreenshot();
	});

	test('tertiary button - default state', async ({ page }) => {
		const tertiaryButton = page.locator('#ontario-button-tertiary');
		await expect(tertiaryButton).toHaveScreenshot();
	});
});

test.describe('Ontario Button - focus states', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	test('primary button - focus state', async ({ page }) => {
		await page.waitForSelector('#ontario-button-primary.hydrated');
		await page.waitForSelector('#ontario-button-primary >>> button');

		const host = page.locator('#ontario-button-primary');
		const inner = page.locator('#ontario-button-primary >>> button');

		await inner.focus();

		// Capture the host with padding so the focus ring is included
		await expectPaddedScreenshot(page, host);
	});

	test('secondary button - focus state', async ({ page }) => {
		await page.waitForSelector('#ontario-button-secondary.hydrated');
		await page.waitForSelector('#ontario-button-secondary >>> button');

		const host = page.locator('#ontario-button-secondary');
		const inner = page.locator('#ontario-button-secondary >>> button');

		await inner.focus();

		// Capture the host with padding so the focus ring is included
		await expectPaddedScreenshot(page, host);
	});

	test('tertiary button - focus state', async ({ page }) => {
		await page.waitForSelector('#ontario-button-tertiary.hydrated');
		await page.waitForSelector('#ontario-button-tertiary >>> button');

		const host = page.locator('#ontario-button-tertiary');
		const inner = page.locator('#ontario-button-tertiary >>> button');

		await inner.focus();

		// Capture the host with padding so the focus ring is included
		await expectPaddedScreenshot(page, host);
	});
});

test.describe('Ontario Button - hover states', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	test('primary button - hover state', async ({ page }) => {
		const button = page.locator('#ontario-button-primary');
		await button.hover();
		await expect(button).toHaveScreenshot();
	});

	test('secondary button - hover state', async ({ page }) => {
		const button = page.locator('#ontario-button-secondary');
		await button.hover();
		await expect(button).toHaveScreenshot();
	});

	test('tertiary button - hover state', async ({ page }) => {
		const button = page.locator('#ontario-button-tertiary');
		await button.hover();
		await expect(button).toHaveScreenshot();
	});
});

test.describe('Ontario Button - active states', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	test('primary button - active state', async ({ page }) => {
		const button = page.locator('#ontario-button-primary');
		await button.hover(); // to ensure it's "pressable"
		await page.mouse.down();
		await expect(button).toHaveScreenshot();
		await page.mouse.up(); // cleanup
	});

	test('secondary button - active state', async ({ page }) => {
		const button = page.locator('#ontario-button-secondary');
		await button.hover(); // to ensure it's "pressable"
		await page.mouse.down();
		await expect(button).toHaveScreenshot();
		await page.mouse.up(); // cleanup
	});

	test('tertiary button - active state', async ({ page }) => {
		const button = page.locator('#ontario-button-tertiary');
		await button.hover(); // to ensure it's "pressable"
		await page.mouse.down();
		await expect(button).toHaveScreenshot();
		await page.mouse.up(); // cleanup
	});
});

test.describe('Ontario Button - French labels', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/components/ontario-button');
	});

	for (const type of ['primary', 'secondary', 'tertiary']) {
		test(`${type} button - French label`, async ({ page }) => {
			const button = page.locator(`#ontario-button-french-${type}`);
			await expect(button).toHaveScreenshot();
		});
	}
});
