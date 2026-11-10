import { h } from '@stencil/core';
import { CaptionType, CaptionTypes } from './input-caption.types';
import { MessageContentType } from './input-caption.enum';
import { CaptionInfo, Caption } from './caption.interface';
import { printInvalidFormatWarning, printMissingPropWarning } from '../../validation/component-message';
import { printInvalidPropWarning } from '../../validation/invalid-prop-warning';

export class InputCaption implements CaptionInfo {
	/**
	 * The text to display as caption.
	 */
	captionText: string;

	/**
	 * The type of caption to render.
	 */
	captionType?: CaptionType = 'default';

	/**
	 * Determine whether the input field is required.
	 */
	required?: boolean = false;

	/**
	 * Determine whether the rendered element is a `<label>` or `<legend>`.
	 */
	isLegend?: boolean = false;

	/**
	 * Name of the component instantiating the class.
	 * This is used for validation warning message.
	 */
	componentTagName: string;

	language: any = 'en';

	translations: any;

	/**
	 * Set the class members
	 * Output a console warning message if the provided `label` type is incorrect
	 * @param caption object containing the essential data to configure the input label
	 */
	constructor(
		componentTagName: string,
		caption: Caption | string,
		translations: any,
		language: any,
		isLegend: boolean = false,
		required: boolean = false,
	) {
		let captionObject: Caption;

		if (typeof caption === 'string') {
			try {
				captionObject = JSON.parse(caption) as Caption;
			} catch {
				captionObject = { captionText: caption, captionType: 'default' };
			}
		} else {
			captionObject = caption;
		}

		this.componentTagName = componentTagName.toLocaleLowerCase();
		this.captionText = captionObject?.captionText;
		this.captionType =
			(captionObject?.captionType && CaptionTypes.find((type) => type === captionObject.captionType?.toLowerCase())) ||
			'default';
		this.required = required;
		this.isLegend = isLegend;
		this.translations = translations;
		this.language = language;

		this.validateCaption(this);
	}

	/**
	 * Return the `<label>` element for text inputs
	 * @param captionFor Set the `htmlFor` attribute
	 * @param hasHintExpander Indicate whether the component the label is for has a hint expander or not
	 * @param disableRequiredFlag Disable the required/optional label text _(only use in highly special cases)_
	 * @param additionalClass Extra class to append to the rendered `label`/`legend` (e.g. a component's own visual class)
	 * @returns element containing the caption for the input
	 */
	getCaption = (
		captionFor?: string | undefined,
		hasHintExpander: boolean = false,
		disableRequiredFlag: boolean = false,
		additionalClass?: string,
	): HTMLElement => {
		const captionText = this.captionText && this.captionText.toLowerCase();
		const captionContent = this.isLegend ? (
			<legend class={this.getClass(additionalClass)}>
				{this.captionType === 'heading' ? <h1>{this.captionText}</h1> : this.captionText}
				{!disableRequiredFlag && this.getRequiredFlagElement()}
				{hasHintExpander && this.getHintExpanderAccessibilityText(captionText, false)}
			</legend>
		) : (
			<label htmlFor={captionFor} class={this.getClass(additionalClass)}>
				{this.captionText}
				{!disableRequiredFlag && this.getRequiredFlagElement()}
				{hasHintExpander && this.getHintExpanderAccessibilityText(captionText, false)}
			</label>
		);

		// with `this.captionType` already set to one of the enum values, the comparison no longer needs the `toLowerCase()` transform
		return this.captionType === 'heading' && !this.isLegend ? <h1>{captionContent}</h1> : captionContent;
	};

	getHintExpanderAccessibilityText(captionText: string, hasHintExpanderOnOption: boolean = false): HTMLElement {
		const multipleOptionsMessage = (
			<span class="ontario-show-for-sr">
				{this.translations.accessibility.moreInfo[this.language]} "{captionText.toLowerCase()}"{' '}
				{this.translations.accessibility.checkboxHintExpander[this.language]}
			</span>
		);

		const singleOptionMessage = (
			<span class="ontario-show-for-sr">
				{this.translations.accessibility.moreInfo[this.language]} "{captionText.toLowerCase()}"{' '}
				{this.translations.accessibility.singleHintExpander[this.language]}
			</span>
		);
		return this.componentTagName === 'ontario-checkboxes'
			? !hasHintExpanderOnOption
				? multipleOptionsMessage
				: singleOptionMessage
			: singleOptionMessage;
	}

	/**
	 * Determines which flag text to use between `required` and `optional`
	 * @returns `required` or `optional` flag text
	 */
	private getRequiredFlagText(): string {
		return this.required
			? this.translations && `(${this.translations.required[this.language]})`
			: this.translations && `(${this.translations.optional[this.language]})`;
	}

	/**
	 * Get the HTML for the required/optional flag.
	 * @returns CSS class for the label/legend.
	 */
	private getRequiredFlagElement(): HTMLElement {
		return <span class="ontario-label__flag">{this.getRequiredFlagText()}</span>;
	}

	/**
	 * Get the CSS class for the `label` element.
	 * @param additionalClass Extra class to append (e.g. a component's own visual class)
	 * @returns CSS class for the `label` element.
	 */
	private getClass(additionalClass?: string): string {
		const baseClass =
			this.captionType === 'large' || this.captionType === 'heading'
				? this.isLegend
					? `ontario-fieldset__legend ontario-fieldset__legend--${this.captionType}`
					: `ontario-label ontario-label--${this.captionType}`
				: this.isLegend
					? 'ontario-fieldset__legend'
					: 'ontario-label';

		return additionalClass ? `${baseClass} ${additionalClass}` : baseClass;
	}

	/**
	 * Validate caption input by user and output warning message to the console if:
	 * 1. the `caption` object is not provided
	 * 2. the `captionText` property of the `caption` object is not provided
	 * 3. the `captionText` property of the `caption` object is empty or contain only spaces
	 * 4. the `captionType` property of the `caption` object is not provided
	 * 5. the `captionType` property of the `caption` object is incorrect
	 */
	private validateCaption(caption?: InputCaption) {
		let messageType;

		// undefined `caption` object
		if (!caption || Object.keys(caption).length <= 0) {
			messageType = MessageContentType.UndefinedCaptionObject;
		} else {
			// undefined `captionText` property
			if (!caption.captionText) {
				messageType = MessageContentType.UndefinedCaptionText;
			} else {
				// `captionText` that is empty or contains only spaces
				if (/^\s*$/.test(caption.captionText)) {
					messageType = MessageContentType.EmptyCaptionText;
				}
			}

			// undefined `captionType`
			if (!caption.captionType) {
				messageType = MessageContentType.UndefinedCaptionType;
			} else {
				// incorrect `captionType`
				if (!CaptionTypes.includes(caption?.captionType?.toLowerCase() as CaptionType)) {
					messageType = MessageContentType.IncorrectCaptionType;
				}
			}
		}

		if (messageType) {
			this.printCaptionWarning(messageType, caption?.captionType);
		}
	}

	/**
	 * Print the warning message to the console that matches the type of caption validation failure
	 * @param messageType determine the content of warning message to output
	 * @param captionType the `captionType` value that was provided, shown when it is incorrect
	 */
	private printCaptionWarning(messageType: MessageContentType, captionType?: string) {
		const componentTag = `<${this.componentTagName.toLowerCase()}>`;
		const blankCaptionConsequence = `A blank followed by a ${this.getRequiredFlagText() || '(optional)'} flag is assumed.`;

		switch (messageType) {
			case MessageContentType.UndefinedCaptionObject:
				printMissingPropWarning({ propName: 'caption', componentTag, consequence: blankCaptionConsequence });
				break;

			case MessageContentType.UndefinedCaptionText:
				printMissingPropWarning({ propName: 'captionText', componentTag, consequence: blankCaptionConsequence });
				break;

			case MessageContentType.EmptyCaptionText:
				printInvalidFormatWarning({
					propName: 'captionText',
					componentTag,
					expected: 'text that is not empty or only spaces',
					consequence: blankCaptionConsequence,
				});
				break;

			case MessageContentType.UndefinedCaptionType:
				printMissingPropWarning({
					propName: 'captionType',
					componentTag,
					consequence: 'The default type is assumed.',
				});
				break;

			case MessageContentType.IncorrectCaptionType:
				printInvalidPropWarning({
					propName: 'captionType',
					componentTag,
					propValue: captionType,
					allowedValues: CaptionTypes,
					defaultValue: 'default',
				});
				break;
		}
	}
}
