import { OntarioBadge } from '@ongov/ontario-design-system-component-library-react';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# ontario-badge

Use badges to indicate the status of a page or section.

Do not use a badge to bring a user’s attention to important content.

## Usage guidance

Please refer to the [Ontario Design System](https://designsystem.ontario.ca/components/detail/badges.html) for current documentation guidance for badges.

## Configuration

Once the component package has been installed (see Ontario Design System Component Library for installation instructions), the badge component can be added directly into the project's code, and can be customized by updating the properties outlined [here](#properties). Please see the [examples](#examples) below for how to configure the component.

## Examples

Example of a badge component, where the user is explicitly passing in content through the `label` property.

```mdx-code-block
<Tabs
	defaultValue="html"
	values={[
		{label: 'HTML', value: 'html'},
		{label: 'React', value: 'react'},
		{label: 'Angular', value: 'angular'},
	]}
	groupId="framework"
	queryString="framework">
<TabItem value="html">
```

```html
<ontario-badge label="Not started"></ontario-badge>
```

```mdx-code-block
</TabItem>
<TabItem value="react">
```

```tsx
<OntarioBadge label="Not started"></OntarioBadge>
```

```mdx-code-block
</TabItem>
<TabItem value="angular">
```

```html
<ontario-badge [label]="'Not started'"></ontario-badge>
```

```mdx-code-block
</TabItem>
</Tabs>
```

<div>
	<OntarioBadge
		label="Not started"
	></OntarioBadge>
</div>

This is another example of a badge. This time, the content is passed as a child of the `ontario-badge` component. A `colour` option is also passed.

```mdx-code-block
<Tabs
	defaultValue="html"
	values={[
		{label: 'HTML', value: 'html'},
		{label: 'React', value: 'react'},
		{label: 'Angular', value: 'angular'},
	]}
	groupId="framework"
	queryString="framework">
<TabItem value="html">
```

```html
<ontario-badge colour="light-teal">Completed</ontario-badge>
```

```mdx-code-block
</TabItem>
<TabItem value="react">
```

```tsx
<OntarioBadge colour="lightTeal">Completed</OntarioBadge>
```

```mdx-code-block
</TabItem>
<TabItem value="angular">
```

```html
<ontario-badge [colour]="'lightTeal'">Completed</ontario-badge>
```

```mdx-code-block
</TabItem>
</Tabs>
```

<div>
	<OntarioBadge
		colour="light-teal"
	>
		Completed
	</OntarioBadge>
</div>

## Accessibility

A badge's visible text is its accessible name by default. Use `accessibleLabel` (`accessible-label`) only when screen reader users need more context than the visible label provides.

```html
<ontario-badge accessible-label="This training is currently in progress.">In progress</ontario-badge>
```

### Migrating from `aria-label-text`

The `aria-label-text` attribute (`ariaLabelText` property) is deprecated in favour of `accessible-label` (`accessibleLabel` property), and will be removed in the next major version. Anything starting with `aria-` is treated as an official ARIA attribute, so accessibility scanners such as axe report the made-up `aria-label-text` attribute as a critical `aria-valid-attr` violation on the host element. Until it is removed, `aria-label-text` is still used as the accessible name when `accessible-label` is not set, and `accessible-label` takes precedence when both are set. Rename it to clear the violation.

```html
<!-- Before -->
<ontario-badge aria-label-text="This training is currently in progress.">In progress</ontario-badge>

<!-- After -->
<ontario-badge accessible-label="This training is currently in progress.">In progress</ontario-badge>
```

In React and Angular, rename the `ariaLabelText` property to `accessibleLabel`.

## Technical Note: SSR (Server-Side Rendering) Considerations

The Ontario Badge component supports server-side rendering, with a few considerations:

- **Preferred content source:** Pass badge text through the `label` prop.
- **Slotted content caveat:** Slotted children rely on fallback `host.textContent`, which is not reliably available during SSR.
- **Framework guidance:** For deterministic SSR output, prefer `label` over slotted children.

### SSR-safe example:

```tsx
<OntarioBadge label="In progress"></OntarioBadge>
```

<!-- Auto Generated Below -->

## Overview

Ontario Badge displays concise status labels and metadata.

For component guidance, see:

- https://designsystem.ontario.ca/components/detail/badges.html
- https://designsystem.ontario.ca/developer-docs/components/ontario-badge/

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                                                                                                                           | Type                                                                                                    | Default     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------- |
| `accessibleLabel` | `accessible-label` | An accessible label for screen readers. Used to provide more context to screen readers if necessary. This property is optional.                                                                                                                                                                                                                                                                                                       | `string \| undefined`                                                                                   | `undefined` |
| `ariaLabelText`   | `aria-label-text`  | <span style="color:red">**[DEPRECATED]**</span> Use `accessibleLabel` (`accessible-label`) instead. `aria-label-text` is not a valid ARIA attribute, so accessibility scanners such as axe report it as an `aria-valid-attr` violation on the host element. It is used as the accessible name only when `accessibleLabel` is not set, and will be removed in the next major version.<br/><br/>An accessible label for screen readers. | `string \| undefined`                                                                                   | `undefined` |
| `colour`          | `colour`           | The colour of the badge.                                                                                                                                                                                                                                                                                                                                                                                                              | `"black" \| "dark-grey" \| "green" \| "grey" \| "light-teal" \| "red" \| "teal" \| "white" \| "yellow"` | `'teal'`    |
| `label`           | `label`            | The label for the badge. Official guidance is to keep the label length within 15 characters.                                                                                                                                                                                                                                                                                                                                          | `string`                                                                                                | `undefined` |

## Dependencies

### Used by

- [ontario-task](../ontario-task)

### Graph

```mermaid
graph TD;
  ontario-task --> ontario-badge
  style ontario-badge fill:#f9f,stroke:#333,stroke-width:4px
```

---

_Built with [StencilJS](https://stenciljs.com/)_
