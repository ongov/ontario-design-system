import { expect, Locator } from '@playwright/test';
import { test } from '@stencil/playwright';
import AxeBuilder from '@axe-core/playwright';
import {
	OntarioColourAccentIconColoursBlack,
	OntarioColourAccentIconColoursWhite,
} from '@ongov/ontario-design-system-design-tokens/tokens';

const smallBreakpoint = 640;
const desktopBreakpoint = 1168;
const mobileViewportWidth = 400;
const tabletViewportWidth = 800;
const desktopViewportWidth = 1280;
const viewportHeight = 900;
const menuIconViewportWidths = [
	mobileViewportWidth,
	tabletViewportWidth,
	desktopBreakpoint - 1,
	desktopBreakpoint,
	desktopBreakpoint + 1,
	desktopViewportWidth,
];
const searchIconViewportWidths = [
	mobileViewportWidth,
	smallBreakpoint - 1,
	smallBreakpoint,
	tabletViewportWidth,
	desktopBreakpoint - 1,
	desktopBreakpoint,
	desktopBreakpoint + 1,
	desktopViewportWidth,
];

const menuItemsJson = JSON.stringify([
	{ title: 'Item 1', href: '/item-1' },
	{ title: 'Item 2', href: '/item-2' },
	{ title: 'Item 3', href: '/item-3' },
]);

test.describe('ontario-header - ontario type', () => {
	let host: Locator;

	test.beforeEach(async ({ page }) => {
		await page.setContent(`
			<ontario-header type="ontario" disable-dynamic-menu="true" menu-items='${menuItemsJson}'></ontario-header>
		`);
		await page.waitForChanges();
		host = page.locator('ontario-header');
	});

	test('renders and is hydrated', async () => {
		await expect(host).toBeAttached();
		await expect(host).toHaveClass('hydrated');
	});

	test('renders the ontario header wrapper', async () => {
		await expect(host.locator('.ontario-header')).toHaveCount(1);
	});

	test('renders the language toggle child component', async () => {
		await expect(host.locator('ontario-language-toggle')).toHaveCount(1);
	});

	test('renders the search input and submit button', async () => {
		await expect(host.locator('#ontario-search-input-field')).toBeAttached();
		await expect(host.locator('#ontario-search-submit')).toBeAttached();
	});

	test('search submit icon changes fill on hover and focus', async ({ page }) => {
		await page.setViewportSize({ width: desktopViewportWidth, height: viewportHeight });

		const searchButton = host.locator('#ontario-search-submit');
		const iconPath = searchButton.locator('svg path');
		const getComputedColour = (colour: string) =>
			page.evaluate((value) => {
				const probe = document.createElement('span');
				probe.style.color = value;
				document.body.append(probe);
				const computedColour = getComputedStyle(probe).color;
				probe.remove();
				return computedColour;
			}, colour);
		const blackFill = await getComputedColour(OntarioColourAccentIconColoursBlack);
		const whiteFill = await getComputedColour(OntarioColourAccentIconColoursWhite);

		await expect(iconPath).toHaveCSS('fill', blackFill);
		await searchButton.hover();
		await expect(iconPath).toHaveCSS('fill', whiteFill);

		await page.mouse.move(0, 0);
		await expect(iconPath).toHaveCSS('fill', blackFill);
		await searchButton.focus();
		await expect(iconPath).toHaveCSS('fill', whiteFill);
	});

	test('toggles the search bar open and closed on mobile search button click', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 800 });

		const header = host.locator('#ontario-header');
		await expect(header).not.toHaveClass(/ontario-header--search-open/);

		await host.locator('#ontario-header-search-toggler').click();
		await page.waitForChanges();
		await expect(header).toHaveClass(/ontario-header--search-open/);

		await host.locator('#ontario-header-search-close').click({ force: true });
		await page.waitForChanges();
		await expect(header).not.toHaveClass(/ontario-header--search-open/);
	});

	test('uses supported search icon sizes across responsive boundaries', async ({ page }) => {
		for (const width of searchIconViewportWidths) {
			await page.setViewportSize({ width, height: viewportHeight });
			await page.waitForChanges();
			const searchToggle = host.locator('#ontario-header-search-toggler');
			const submitIcon = host.locator('#ontario-search-submit ontario-icon-search svg');

			if (await searchToggle.isVisible()) {
				const toggleIcon = searchToggle.locator('ontario-icon-search svg');
				await expect(toggleIcon).toBeVisible();
				const toggleBounds = await toggleIcon.boundingBox();
				expect(toggleBounds!.width).toBeCloseTo(32);
				await searchToggle.click();
				await page.waitForChanges();
			}

			await expect(submitIcon).toBeVisible();
			const submitBounds = await submitIcon.boundingBox();
			expect(submitBounds!.width).toBeCloseTo(width < desktopBreakpoint ? 32 : 24);
			if (await searchToggle.isHidden()) {
				const closeButton = host.locator('#ontario-header-search-close');
				if (await closeButton.isVisible()) {
					await closeButton.click();
					await page.waitForChanges();
				}
			}
		}
	});

	test('toggles the menu open and closed when the menu button is clicked', async ({ page }) => {
		const menuButton = host.locator('#ontario-header-menu-toggler');
		await expect(menuButton).toHaveAttribute('aria-expanded', 'false');

		await menuButton.click();
		await page.waitForChanges();
		await expect(menuButton).toHaveAttribute('aria-expanded', 'true');

		await menuButton.click();
		await page.waitForChanges();
		await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
	});

	test('renders the overflow menu with the provided menu items', async () => {
		const overflowMenu = host.locator('ontario-header-overflow-menu');
		await expect(overflowMenu).toHaveCount(1);
	});
});

test.describe('ontario-header - responsive menu icons', () => {
	test('uses standard icon sizes and strokes across header variants', async ({ page }) => {
		await page.setContent(`
			<ontario-header
				type="ontario"
				disable-dynamic-menu="true"
				application-header-info='{"title": "Application name", "href": "/"}'
				menu-items='${menuItemsJson}'
			></ontario-header>
			<ontario-icon-menu></ontario-icon-menu>
			<ontario-icon-close></ontario-icon-close>
		`);
		await page.waitForChanges();
		const host = page.locator('ontario-header');

		for (const type of ['ontario', 'application', 'serviceOntario'] as const) {
			await host.evaluate((element: HTMLOntarioHeaderElement, headerType) => {
				element.type = headerType;
			}, type);
			await page.waitForChanges();
			for (const width of menuIconViewportWidths) {
				await page.setViewportSize({ width, height: viewportHeight });
				await page.waitForChanges();
				if (type === 'ontario' && width >= desktopBreakpoint) continue;
				const id = type === 'ontario' ? 'ontario-header-menu-toggler' : 'ontario-application-header-menu-toggler';
				const button = host.locator(`#${id}`);
				const menuSvg = button.locator('ontario-icon-menu svg');
				await expect(menuSvg).toBeVisible();
				await expect(menuSvg).not.toHaveAttribute('part', 'svg');
				await expect(menuSvg.locator('path')).toHaveCSS('stroke-width', '0px');
				await expect(menuSvg).toHaveCSS('width', '32px');

				await button.click();
				await page.waitForChanges();
				const closeSvg = button.locator('ontario-icon-close svg');
				await expect(closeSvg).toBeVisible();
				await expect(closeSvg).not.toHaveAttribute('part', 'svg');
				await expect(closeSvg.locator('path')).toHaveCSS('stroke-width', '0px');
				await expect(closeSvg).toHaveCSS('width', '32px');
				await button.click();
				await page.waitForChanges();
			}
		}

		for (const tag of ['ontario-icon-menu', 'ontario-icon-close']) {
			const path = page.locator(`body > ${tag} svg path`);
			await expect(path).toHaveCSS('stroke-width', '0px');
		}
	});
});

test.describe('ontario-header - ontario type with sign-in menu items', () => {
	test('desktop arrows rotate on the icon host without changing standalone icons', async ({ page }) => {
		await page.setViewportSize({ width: desktopViewportWidth, height: viewportHeight });
		await page.setContent(`
			<ontario-header
				type="ontario"
				disable-dynamic-menu="true"
				menu-items='${menuItemsJson}'
				sign-in-menu-items='${menuItemsJson}'
			></ontario-header>
		`);
		await page.waitForChanges();

		for (const buttonId of ['ontario-header-menu-toggler', 'ontario-header-sign-in-toggler']) {
			const button = page.locator(`ontario-header #${buttonId}`);
			const icon = button.locator('ontario-icon-dropdown-arrow');
			const svg = icon.locator('svg');
			await expect(svg).not.toHaveAttribute('part', 'svg');
			await expect(svg).toHaveCSS('width', '24px');
			await expect(svg).toHaveCSS('height', '24px');
			await expect(svg.locator('path')).toHaveCSS('stroke-width', '0px');
			await expect(svg).toHaveCSS('transform', 'none');
			await expect(icon).toHaveCSS('transform', 'none');

			await button.click();
			await page.waitForChanges();
			await expect(icon).toHaveClass(/ontario-header__dropdown-icon--rotated/);
			await expect(icon).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
			await expect(svg).toHaveCSS('transform', 'none');
			await button.click();
			await page.waitForChanges();
			await expect(icon).not.toHaveClass(/ontario-header__dropdown-icon--rotated/);
			await expect(icon).toHaveCSS('transform', 'none');
		}

		await page.evaluate(() => document.body.append(document.createElement('ontario-icon-dropdown-arrow')));
		await page.waitForChanges();
		const standaloneSvg = page.locator('body > ontario-icon-dropdown-arrow').locator('svg');
		await expect(standaloneSvg).toHaveCSS('width', '24px');
		await expect(standaloneSvg).toHaveCSS('height', '24px');
		await expect(standaloneSvg.locator('path')).toHaveCSS('stroke-width', '0px');
		await expect(standaloneSvg).toHaveCSS('transform', 'none');
	});

	test('renders the sign-in button when signInMenuItems is provided', async ({ page }) => {
		await page.setContent(`
			<ontario-header
				type="ontario"
				disable-dynamic-menu="true"
				menu-items='${menuItemsJson}'
				sign-in-menu-items='${menuItemsJson}'
			></ontario-header>
		`);
		await page.waitForChanges();

		const signInButton = page.locator('ontario-header #ontario-header-sign-in-toggler');
		await expect(signInButton).toBeAttached();
	});
});

test.describe('ontario-header - application type', () => {
	let host: Locator;

	test.beforeEach(async ({ page }) => {
		await page.setContent(`
			<ontario-header
				type="application"
				application-header-info='{"title": "Application name", "href": "/application-homepage"}'
				menu-items='${menuItemsJson}'
			></ontario-header>
		`);
		await page.waitForChanges();
		host = page.locator('ontario-header');
	});

	test('renders the application header wrapper', async () => {
		await expect(host.locator('.ontario-application-header')).toHaveCount(1);
	});

	test('renders the application subheader title as a link when href is provided', async () => {
		const heading = host.locator('.ontario-application-subheader__heading a');
		await expect(heading).toHaveText('Application name');
		await expect(heading).toHaveAttribute('href', '/application-homepage');
	});
});

test.describe('ontario-header - serviceOntario type', () => {
	test('renders the ServiceOntario subheader', async ({ page }) => {
		await page.setContent(`
			<ontario-header
				type="serviceOntario"
				application-header-info='{"title": "ServiceOntario Service"}'
			></ontario-header>
		`);
		await page.waitForChanges();

		const host = page.locator('ontario-header');
		await expect(host.locator('.ontario-service-subheader')).toHaveCount(1);
		await expect(host.locator('.ontario-service-subheader__description')).toHaveText('ServiceOntario Service');
	});
});

test.describe('ontario-header - accessibility', () => {
	test('has no accessibility violations for the ontario type header', async ({ page }) => {
		await page.setContent(`
			<ontario-header type="ontario" disable-dynamic-menu="true" menu-items='${menuItemsJson}'></ontario-header>
		`);
		await page.waitForChanges();

		const results = await new AxeBuilder({ page }).include('ontario-header').analyze();
		expect(results.violations).toEqual([]);
	});
});
