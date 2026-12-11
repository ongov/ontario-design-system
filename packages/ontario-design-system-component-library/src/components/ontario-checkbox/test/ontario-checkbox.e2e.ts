import { expect, Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { test, EventSpy, E2EPage } from '@stencil/playwright';

test.describe('ontario-checkbox', () => {
	let host: Locator;
	let input: Locator;
	let label: Locator;
	let changeSpy: EventSpy;
	let checkboxOnChangeSpy: EventSpy;

	test.beforeEach(async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		host = page.locator('ontario-checkbox').first();
		input = host.locator('input[type="checkbox"]');
		label = host.locator('.ontario-checkbox__label');
		changeSpy = await page.spyOnEvent('change');
		checkboxOnChangeSpy = await page.spyOnEvent('checkboxOnChange');
	});

	test('updates the component checked state and emits host/custom change details when toggled', async ({ page }) => {
		await label.click();
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.checked)).toBe(true);
		await expect(changeSpy).toHaveReceivedEventTimes(1);
		expect(checkboxOnChangeSpy.events[checkboxOnChangeSpy.events.length - 1].detail).toEqual({
			checked: true,
			id: 'terms',
			value: 'agreed',
		});
	});

	test('unchecks the checkbox when toggled twice', async ({ page }) => {
		await label.click();
		await page.waitForChanges();
		await label.click();
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.checked)).toBe(false);
		expect(checkboxOnChangeSpy.events[checkboxOnChangeSpy.events.length - 1].detail).toEqual({
			checked: false,
			id: 'terms',
			value: 'agreed',
		});
	});

	test('applies an external checked update to the rendered checkbox', async ({ page }) => {
		await host.evaluate((element: HTMLOntarioCheckboxElement) => {
			element.checked = true;
		});
		await page.waitForChanges();

		await expect(input).toBeChecked();
	});

	test('toggles via keyboard: Tab focuses the input and Space checks it', async ({ page }) => {
		await page.keyboard.press('Tab');
		await expect(input).toBeFocused();

		await page.keyboard.press('Space');
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.checked)).toBe(true);
		await expect(input).toBeChecked();

		await page.keyboard.press('Space');
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.checked)).toBe(false);
	});
});

test.describe('ontario-checkbox - required validation', () => {
	test('blocks native form validation when required and unchecked, and passes once checked', async ({ page }) => {
		await page.setContent(`
			<form id="test-form">
				<ontario-checkbox
					element-id="terms"
					label="I have read and agree to the Terms and Conditions"
					name="terms"
					value="agreed"
					required
				></ontario-checkbox>
			</form>
		`);
		await page.waitForChanges();

		const form = page.locator('#test-form');
		const checkboxLabel = page.locator('ontario-checkbox').first().locator('.ontario-checkbox__label');

		expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false);

		// Click the label, not the input directly - the input is visually positioned
		// underneath the label's box/checkmark pseudo-elements, which intercept clicks.
		await checkboxLabel.click();
		await page.waitForChanges();

		expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(true);
	});

	test('passes native form validation when unchecked but not required', async ({ page }) => {
		await page.setContent(`
			<form id="test-form">
				<ontario-checkbox
					element-id="terms"
					label="I have read and agree to the Terms and Conditions"
					name="terms"
					value="agreed"
				></ontario-checkbox>
			</form>
		`);
		await page.waitForChanges();

		expect(await page.locator('#test-form').evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(true);
	});
});

test.describe('ontario-checkbox - automatic required-field error', () => {
	test('shows an automatic error immediately when required and unchecked, with no interaction needed, and clears it once checked', async ({
		page,
	}) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				required
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox').first();
		const checkboxLabel = host.locator('.ontario-checkbox__label');

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.errorMessage)).toBe(
			'You must select this checkbox to continue.',
		);
		await expect(host.locator('.ontario-input--error')).toBeVisible();

		await checkboxLabel.click();
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.errorMessage)).toBeUndefined();
		await expect(host.locator('.ontario-input--error')).toHaveCount(0);
	});

	test('does not show an automatic error when unchecked but not required', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox').first();
		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.errorMessage)).toBeUndefined();
		await expect(host.locator('.ontario-input--error')).toHaveCount(0);
	});

	test('uses requiredValidationMessage instead of the default translation when provided', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				required
				required-validation-message="Please accept the Terms and Conditions to proceed."
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox').first();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.errorMessage)).toBe(
			'Please accept the Terms and Conditions to proceed.',
		);
	});
});

test.describe('ontario-checkbox - form association', () => {
	test('participates in native FormData submission as a single value, independent of the checkbox group', async ({
		page,
	}) => {
		await page.setContent(`
			<form id="test-form">
				<ontario-checkbox
					element-id="terms"
					label="I have read and agree to the Terms and Conditions"
					name="terms"
					value="agreed"
				></ontario-checkbox>
			</form>
		`);
		await page.waitForChanges();

		const getFormValue = () =>
			page.evaluate(() => new FormData(document.getElementById('test-form') as HTMLFormElement).get('terms'));

		expect(await getFormValue()).toBeNull();

		await page.locator('ontario-checkbox').first().locator('.ontario-checkbox__label').click();
		await page.waitForChanges();

		expect(await getFormValue()).toBe('agreed');

		await page.locator('ontario-checkbox').first().locator('.ontario-checkbox__label').click();
		await page.waitForChanges();

		expect(await getFormValue()).toBeNull();
	});

	test('restores its initial checked state when the parent form is reset', async ({ page }) => {
		await page.setContent(`
			<form id="test-form">
				<ontario-checkbox
					element-id="terms"
					label="I have read and agree to the Terms and Conditions"
					name="terms"
					value="agreed"
				></ontario-checkbox>
			</form>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox').first();
		const getFormValue = () =>
			page.evaluate(() => new FormData(document.getElementById('test-form') as HTMLFormElement).get('terms'));

		await host.locator('.ontario-checkbox__label').click();
		await page.waitForChanges();
		expect(await getFormValue()).toBe('agreed');

		await page.locator('#test-form').evaluate((el: HTMLFormElement) => el.reset());
		await page.waitForChanges();

		expect(await host.evaluate((element: HTMLOntarioCheckboxElement) => element.checked)).toBe(false);
		await expect(host.locator('input[type="checkbox"]')).not.toBeChecked();
		expect(await getFormValue()).toBeNull();
	});
});

test.describe('ontario-checkbox - accessibility', () => {
	const expectNoAxeViolations = async (page: E2EPage, selector: string, disabledRules: string[] = []) => {
		const results = await new AxeBuilder({ page }).include(selector).disableRules(disabledRules).analyze();
		expect(results.violations).toHaveLength(0);
	};

	test('has no accessibility violations - default state', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		await expectNoAxeViolations(page, 'ontario-checkbox');
	});

	test('has no accessibility violations - required state', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				required
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		// svg-img-alt is disabled: the required, unchecked state shows the same shared error icon.
		// Re-enable once DS-2845 gives the shared icons an accessible name or makes them decorative.
		await expectNoAxeViolations(page, 'ontario-checkbox', ['svg-img-alt']);
	});

	test('has no accessibility violations - error state', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				error-message="Please accept the Terms and Conditions to proceed."
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		// svg-img-alt is disabled: the shared ontario-icon-alert-error used by error messages has no accessible text.
		// Re-enable once DS-2845 gives the shared icons an accessible name or makes them decorative.
		await expectNoAxeViolations(page, 'ontario-checkbox', ['svg-img-alt']);
	});

	test('associates the error message with the checkbox when required and unchecked', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				required
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-checkbox').first();
		const checkboxInput = host.locator('input[type="checkbox"]');
		const errorMessage = host.locator('.ontario-error-messaging__content');

		await expect(errorMessage).toHaveId('terms-field-error');
		await expect(checkboxInput).toHaveAttribute('aria-invalid', 'true');
		await expect(checkboxInput).toHaveAttribute('aria-describedby', 'terms-field-error');
		await expect(checkboxInput).toHaveAccessibleDescription('You must select this checkbox to continue.');

		await host.locator('.ontario-checkbox__label').click();
		await page.waitForChanges();

		await expect(checkboxInput).not.toHaveAttribute('aria-invalid');
		await expect(checkboxInput).not.toHaveAttribute('aria-describedby');
	});

	test('reports the hint expander expanded state on its button', async ({ page }) => {
		await page.setContent(`
			<ontario-checkbox
				element-id="terms"
				label="I have read and agree to the Terms and Conditions"
				name="terms"
				value="agreed"
				hint-expander='{"hint": "Additional context here", "content": "Example hint expander content for the checkbox"}'
			></ontario-checkbox>
		`);
		await page.waitForChanges();

		const hintExpander = page.locator('ontario-checkbox ontario-hint-expander');
		const hintExpanderButton = hintExpander.locator('button');
		const hintExpanderContainer = hintExpander.locator('.ontario-hint-expander__container');
		const hintExpanderContent = hintExpander.locator('[data-toggle="ontario-expander-content"]');

		await expect(hintExpanderButton).toHaveAttribute('aria-expanded', 'false');
		await expect(hintExpanderContent).toHaveAttribute('aria-hidden', 'true');

		await hintExpanderButton.click();
		await page.waitForChanges();

		await expect(hintExpanderButton).toHaveAttribute('aria-expanded', 'true');
		await expect(hintExpanderContainer).not.toHaveAttribute('aria-expanded');
		await expect(hintExpanderContent).toHaveAttribute('aria-hidden', 'false');
		await expectNoAxeViolations(page, 'ontario-checkbox');

		await hintExpanderButton.click();
		await page.waitForChanges();

		await expect(hintExpanderButton).toHaveAttribute('aria-expanded', 'false');
		await expect(hintExpanderContainer).not.toHaveAttribute('aria-expanded');
		await expect(hintExpanderContent).toHaveAttribute('aria-hidden', 'true');
	});
});

test.describe('ontario-checkbox - vertical spacing', () => {
	const viewports = [
		{ name: 'desktop', width: 1280, height: 800 },
		{ name: 'mobile', width: 375, height: 800 },
	];

	const variants = [
		{ name: 'default', attributes: '' },
		{
			name: 'hint expander',
			attributes: `hint-expander='{"hint": "Additional context here", "content": "Example hint expander content for the checkbox"}'`,
		},
		{ name: 'error', attributes: 'required' },
	];

	for (const viewport of viewports) {
		for (const variant of variants) {
			test(`has 40px between consecutive checkboxes - ${variant.name} - ${viewport.name}`, async ({ page }) => {
				await page.setViewportSize({ width: viewport.width, height: viewport.height });
				await page.setContent(`
					<ontario-checkbox
						element-id="terms"
						label="I have read and agree to the Terms and Conditions"
						name="terms"
						value="agreed"
						${variant.attributes}
					></ontario-checkbox>
					<ontario-checkbox
						element-id="newsletter"
						label="Subscribe to our newsletter"
						name="newsletter"
						value="subscribed"
						${variant.attributes}
					></ontario-checkbox>
				`);
				await page.waitForChanges();

				const gap = await page
					.locator('ontario-checkbox')
					.evaluateAll(([first, second]) =>
						Math.round(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom),
					);

				expect(gap).toBe(40);
			});
		}
	}
});
