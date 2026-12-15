import { render } from '@stencil/vitest';

describe('ontario-accordion', () => {
	it('renders', async () => {
		const page = await render(`<ontario-accordion></ontario-accordion>`);
		expect(page.root).toEqualHtml(`
<ontario-accordion class="hydrated">
  <mock:shadow-root>
    <div>
      <h2></h2>
      <div class="ontario-accordions__container">
        <div class="ontario-accordion__controls">
          <button class="ontario-accordion__button--expand-all" aria-expanded="true">
            <span class="ontario-accordion--expand-open-all">
              <div>
                Collapse all
              </div>
            </span>
          </button>
        </div>
      </div>
    </div>
  </mock:shadow-root>
</ontario-accordion>
`);
	});

	describe('accessible label', () => {
		const accordionData = (key: string) =>
			JSON.stringify([{ label: 'Accordion 1', content: 'Content 1', [key]: 'List of Ontario facts' }]);
		const expandCollapseButton = (key: string) =>
			JSON.stringify({
				expandAllSectionsLabel: 'Expand all',
				collapseAllSectionsLabel: 'Collapse all',
				[key]: 'Expand or collapse all accordion sections',
			});

		const sectionButtonLabel = (root: HTMLElement | undefined) =>
			root?.shadowRoot?.querySelector('.ontario-accordion__button')?.getAttribute('aria-label');
		const expandAllButtonLabel = (root: HTMLElement | undefined) =>
			root?.shadowRoot?.querySelector('.ontario-accordion__button--expand-all')?.getAttribute('aria-label');

		it('should use accessibleLabel as the aria-label of the section and expand all buttons', async () => {
			const page = await render(
				`<ontario-accordion name="accordion" accordion-data='${accordionData('accessibleLabel')}' expand-collapse-button='${expandCollapseButton('accessibleLabel')}'></ontario-accordion>`,
			);

			expect(sectionButtonLabel(page.root)).toBe('List of Ontario facts');
			expect(expandAllButtonLabel(page.root)).toBe('Expand or collapse all accordion sections');
		});

		it('should still use the deprecated ariaLabelText when accessibleLabel is not set', async () => {
			const page = await render(
				`<ontario-accordion name="accordion" accordion-data='${accordionData('ariaLabelText')}' expand-collapse-button='${expandCollapseButton('ariaLabelText')}'></ontario-accordion>`,
			);

			expect(sectionButtonLabel(page.root)).toBe('List of Ontario facts');
			expect(expandAllButtonLabel(page.root)).toBe('Expand or collapse all accordion sections');
		});

		it('should prefer accessibleLabel over the deprecated ariaLabelText', async () => {
			const page = await render(
				`<ontario-accordion name="accordion" accordion-data='${JSON.stringify([{ label: 'Accordion 1', content: 'Content 1', accessibleLabel: 'New name', ariaLabelText: 'Old name' }])}' expand-collapse-button='${JSON.stringify({ accessibleLabel: 'New expand all', ariaLabelText: 'Old expand all' })}'></ontario-accordion>`,
			);

			expect(sectionButtonLabel(page.root)).toBe('New name');
			expect(expandAllButtonLabel(page.root)).toBe('New expand all');
		});

		it('should not log a warning for valid JSON that is not an array', async () => {
			const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
			await render(`<ontario-accordion name="accordion" accordion-data='{"label":"x"}'></ontario-accordion>`);

			expect(warnSpy).not.toHaveBeenCalled();
			warnSpy.mockRestore();
		});
	});
});
