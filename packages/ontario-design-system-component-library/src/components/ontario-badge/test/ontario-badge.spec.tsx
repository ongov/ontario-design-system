import { render } from '@stencil/vitest';

describe('ontario-badge', () => {
	it('should render the expected base html', async () => {
		const page = await render(`<ontario-badge>In progress</ontario-badge>`);

		expect(page.root).toMatchSnapshot();
	});

	it('should override the host textContent with label prop output on the span element', async () => {
		const page = await render(`<ontario-badge label="completed">In progress</ontario-badge>`);

		expect(page.root).toMatchSnapshot();
	});

	it('should render with the ontario-badge--default-light class on the span element', async () => {
		const page = await render(`<ontario-badge colour="lightTeal">In progress</ontario-badge>`);

		expect(page.root).toMatchSnapshot();
	});

	it('should render the aria-label attribute on the span element', async () => {
		const page = await render(
			`<ontario-badge accessible-label="This course is currently in progress.">In progress</ontario-badge>`,
		);

		expect(page.root).toMatchSnapshot();
	});

	it('should still use the deprecated aria-label-text as the aria-label when accessible-label is not set', async () => {
		const page = await render(`<ontario-badge aria-label-text="Old name">In progress</ontario-badge>`);

		expect(page.root?.shadowRoot?.querySelector('span')?.getAttribute('aria-label')).toBe('Old name');
	});

	it('should prefer accessible-label over the deprecated aria-label-text', async () => {
		const page = await render(
			`<ontario-badge accessible-label="New name" aria-label-text="Old name">In progress</ontario-badge>`,
		);

		expect(page.root?.shadowRoot?.querySelector('span')?.getAttribute('aria-label')).toBe('New name');
	});
});
