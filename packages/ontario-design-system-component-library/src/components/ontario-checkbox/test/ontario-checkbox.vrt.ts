import { expect, Locator } from '@playwright/test';
import { E2EPage, test } from '@stencil/playwright';
import { expectVrtScreenshot, withGlobalStyles } from '../../../utils/tests/vrt-helpers';

// Interaction colours are similar, so use a stricter comparison than the default.
const stateOptions = { threshold: 0.02, maxDiffPixels: 100 };

// Create one consistent checkbox page for the new visual scenarios.
const renderCheckbox = async (
	page: E2EPage,
	attributes = '',
	options: {
		width?: number;
		labelAttribute?: string;
		hintExpander?: { hint: string; content: string };
	} = {},
): Promise<{ wrapper: Locator; host: Locator; input: Locator; label: Locator }> => {
	// Use the standard desktop width unless the scenario is testing a mobile layout.
	const width = options.width ?? 640;
	const labelAttribute = options.labelAttribute ?? 'label="I have read and agree to the Terms and Conditions"';
	const hintExpander = options.hintExpander ? `hint-expander='${JSON.stringify(options.hintExpander)}'` : '';

	// Load the component with the real global styles in a stable, padded screenshot area.
	await page.setContent(
		withGlobalStyles(`
				<div id="vrt-checkbox" style="width: ${width}px; padding: 16px; box-sizing: border-box;">
					<ontario-checkbox
						element-id="terms"
						${labelAttribute}
						name="terms"
						value="agreed"
						${hintExpander}
						${attributes}
					></ontario-checkbox>
				</div>
			`),
	);
	await page.waitForChanges();

	// Wait until the web component and its fonts are ready before capturing the image.
	const host = page.locator('ontario-checkbox');
	await expect(host).toHaveClass(/hydrated/);
	await page.evaluate(async () => {
		await document.fonts.ready;
	});

	// Return the screenshot area and controls used by each test.
	return {
		wrapper: page.locator('#vrt-checkbox'),
		host,
		input: host.locator('input'),
		label: host.locator('.ontario-checkbox__label'),
	};
};

/**
 * Visual regression tests for ontario-checkbox.
 *
 * Companion to the E2E suite: these assert pixel-level rendering of the default,
 * hover, checked, focus, required and error states. Baselines are generated in (or
 * matched against) the CI Playwright Linux image - see `Stencil-VRT-CI-Plan.md`.
 */
test.describe('ontario-checkbox - default states', () => {
	test('unchecked - default state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed"></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await expect(host).toHaveClass('hydrated');
		await expect(host).toHaveScreenshot('ontarioCheckbox-unchecked.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});

	test('checked state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed" checked></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await expect(host).toHaveClass('hydrated');
		await expect(host).toHaveScreenshot('ontarioCheckbox-checked.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});

	test('hover state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed"></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await host.locator('.ontario-checkbox__label').hover();
		await expect(host).toHaveScreenshot('ontarioCheckbox-hover.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});
});

test.describe('ontario-checkbox - focus state', () => {
	test('focus state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed"></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await host.locator('input').focus();
		await expect(host).toHaveScreenshot('ontarioCheckbox-focus.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});
});

test.describe('ontario-checkbox - required state', () => {
	test('required - default state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed" required></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await expect(host).toHaveScreenshot('ontarioCheckbox-required.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});
});

test.describe('ontario-checkbox - error state', () => {
	test('error state', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed" error-message="Please accept the Terms and Conditions to proceed."></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');
		await expect(host).toHaveScreenshot('ontarioCheckbox-error.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});

	// A required, unchecked checkbox always shows the red error state automatically,
	// with no `error-message` prop set and no interaction needed.
	test('required - automatic error state when unchecked', async ({ page }) => {
		await page.setContent(
			`<ontario-checkbox element-id="terms" label="I have read and agree to the Terms and Conditions" name="terms" value="agreed" required></ontario-checkbox>`,
		);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox');

		await expect(host).toHaveScreenshot('ontarioCheckbox-required-auto-error.png', {
			animations: 'disabled',
			caret: 'hide',
		});
	});
});

test.describe('ontario-checkbox - DS-3028 additions', () => {
	// Verify the temporary pressed appearance while the mouse button is held down.
	test('active state', async ({ page }) => {
		// Render one normal checkbox and return the screenshot area and clickable label.
		const { wrapper, label } = await renderCheckbox(page);

		// Move the pointer over the label, then press and hold the mouse button.
		await label.hover();
		await page.mouse.down();

		// Compare the pressed appearance with the approved screenshot.
		try {
			await expectVrtScreenshot(wrapper, stateOptions);
		} finally {
			// Always release the mouse, even if the screenshot assertion fails.
			await page.mouse.up();
		}
	});

	// Verify that the error presentation and keyboard focus outline remain visible together.
	test('error with keyboard focus', async ({ page }) => {
		// Add a custom error so the checkbox renders its red error icon, text and border.
		const { wrapper, input } = await renderCheckbox(
			page,
			'error-message="Please accept the Terms and Conditions to proceed."',
		);

		// Put keyboard focus on the checkbox; the blue focus outline should also appear.
		await input.focus();

		// Confirm this is the focused state before taking the screenshot.
		await expect(input).toBeFocused();

		// Compare the combined error and focus appearance with the approved image.
		await expectVrtScreenshot(wrapper, stateOptions);
	});

	test.describe('responsive layout', () => {
		// Use a 375px browser width to represent a common mobile viewport.
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 900 });
		});

		// Verify a normal label wraps and aligns correctly within a 375px mobile viewport.
		test('default label at 375px', async ({ page }) => {
			// Apply 16px padding inside the 375px wrapper, giving the checkbox a 343px content width.
			const { wrapper } = await renderCheckbox(page, '', { width: 375 });

			// Confirm the default label is clear, aligned and fully visible.
			await expectVrtScreenshot(wrapper);
		});

		// Verify a longer sentence wraps without clipping or overlapping the checkbox.
		test('long label at 375px', async ({ page }) => {
			// Render a longer label at the same 343px mobile content width.
			const { wrapper } = await renderCheckbox(page, '', {
				width: 375,
				labelAttribute:
					'label="I have read and agree to the complete terms, privacy notice and conditions for this service"',
			});

			// Confirm the extra lines wrap without moving outside the wrapper.
			await expectVrtScreenshot(wrapper);
		});

		// Verify the structured heading label remains readable and aligned at 375px.
		test('heading label at 375px', async ({ page }) => {
			// Render the label as a heading so its larger typography is exercised.
			const { wrapper } = await renderCheckbox(page, '', {
				width: 375,
				labelAttribute: `label='{"captionText":"I have read and agree to the Terms and Conditions","captionType":"heading"}'`,
			});

			// Confirm the larger heading text remains aligned with the checkbox.
			await expectVrtScreenshot(wrapper);
		});

		// Verify the long-label layout at the narrower 320px reflow width.
		test('long label at 320px', async ({ page }) => {
			// Narrow the browser to 320px and reserve 16px on each side.
			await page.setViewportSize({ width: 320, height: 900 });
			const { wrapper } = await renderCheckbox(page, '', {
				width: 320,
				labelAttribute:
					'label="I have read and agree to the complete terms, privacy notice and conditions for this service"',
			});

			// Confirm the text wraps within 288px without horizontal clipping.
			await expectVrtScreenshot(wrapper);
		});

		// Track the narrow heading-label defect without accepting a broken screenshot as the baseline.
		test('heading label keeps optional flag on one line at 320px', async ({ page }) => {
			test.fail(
				true,
				'DS-3031: the shared optional flag can split inside the word at 320px until the label CSS is fixed.',
			);

			await page.setViewportSize({ width: 320, height: 900 });
			await renderCheckbox(page, '', {
				width: 320,
				labelAttribute: `label='{"captionText":"I have read and agree to the Terms and Conditions","captionType":"heading"}'`,
			});

			const flag = page.locator('ontario-checkbox').locator('.ontario-label__flag');

			// The required/optional marker must remain one unbroken text token.
			await expect(flag).toHaveCSS('white-space', 'nowrap');
		});
	});

	test.describe('hint expander at 375px', () => {
		// Use the same mobile viewport as the responsive layout tests.
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 900 });
		});

		// Verify the hint control before its additional content is opened.
		test('collapsed', async ({ page }) => {
			// Add a hint control but leave its extra content closed.
			const { wrapper } = await renderCheckbox(page, '', {
				width: 375,
				hintExpander: { hint: 'Additional context here', content: 'This is expander content.' },
			});

			// Confirm only the closed hint control is visible.
			await expectVrtScreenshot(wrapper);
		});

		// Verify the opened hint content and its alignment with the checkbox label.
		test('expanded', async ({ page }) => {
			// Start with the same hint example in its closed state.
			const { wrapper, host } = await renderCheckbox(page, '', {
				width: 375,
				hintExpander: { hint: 'Additional context here', content: 'This is expander content.' },
			});

			// Click the hint button so its additional content becomes visible.
			await host.locator('ontario-hint-expander').getByRole('button').click();

			// Confirm the opened content remains aligned and readable.
			await expectVrtScreenshot(wrapper);
		});

		// Verify a content-heavy mobile state with required, hint and error information visible together.
		test('required with hint and long error', async ({ page }) => {
			// Combine required, hint text and a long validation message in one mobile example.
			const { wrapper, host } = await renderCheckbox(
				page,
				`required
					hint-text="Review this information before continuing."
					error-message="Please select this checkbox after you have read and understood all of the information provided."`,
				{
					width: 375,
					hintExpander: {
						hint: 'Additional context here',
						content: 'This is the additional information needed before making a selection.',
					},
				},
			);

			// Open the hint so all supporting content is visible in the screenshot.
			await host.locator('ontario-hint-expander').getByRole('button').click();

			// Confirm the combined content remains readable and does not overlap.
			await expectVrtScreenshot(wrapper, stateOptions);
		});
	});
});
