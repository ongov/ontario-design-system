import validateColor from 'validate-color';
import { printArray } from '../../utils/helper/utils';
import { printConflictingConfigWarning, printInvalidFormatWarning } from '../../utils/validation/component-message';
import { validateValueAgainstArray } from '../../utils/validation/validation-functions';
import { IconColours } from './icon.types';

const DEFAULT_ICON_WIDTH = 24;

export const validateIconWidth = (width: number, iconName: string): number => {
	if (!isNaN(width) && width > 0) {
		return width;
	}

	printInvalidFormatWarning({
		propName: 'icon-width',
		componentTag: `<${iconName}>`,
		expected: 'a positive number',
		received: width,
		consequence: `The default size of ${DEFAULT_ICON_WIDTH}px was assumed.`,
	});
	return DEFAULT_ICON_WIDTH;
};

export interface IconColourValidation {
	colour?: string;
	customColour?: string;
}

export const validateIconColour = (
	colour: string,
	iconName: string,
	fallbackColour = 'black',
): IconColourValidation => {
	if (validateValueAgainstArray(colour, IconColours)) {
		return { colour };
	}
	if (validateColor(colour)) {
		return { customColour: colour };
	}

	printInvalidFormatWarning({
		propName: 'colour',
		componentTag: `<${iconName}>`,
		expected: `one of ${printArray([...IconColours], 'or')}, or a valid CSS colour`,
		received: colour,
		consequence: `The default colour ${fallbackColour} is assumed.`,
	});
	return { colour: fallbackColour };
};

export const validateFixedIconColour = (host: HTMLElement, iconName: string): void => {
	if (host.hasAttribute('colour')) {
		printConflictingConfigWarning({
			propName: 'colour',
			componentTag: `<${iconName}>`,
			description: 'cannot be set. The provided colour is ignored.',
		});
	}
};
