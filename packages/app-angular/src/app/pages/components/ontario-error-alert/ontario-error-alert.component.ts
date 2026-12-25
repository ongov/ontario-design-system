import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ComponentLibraryModule } from '@ongov/ontario-design-system-component-library-angular';

type Field = 'name' | 'region' | 'contactMethod' | 'date' | 'email';
type FormErrors = Partial<Record<Field, string>>;

@Component({
	selector: 'app-error-alert',
	templateUrl: './ontario-error-alert.component.html',
	styleUrls: ['./ontario-error-alert.component.scss'],
	standalone: true,
	imports: [ComponentLibraryModule],
})
export class OntarioErrorAlertPageComponent {
	constructor(private readonly changeDetector: ChangeDetectorRef) {}

	@ViewChild('alert', { read: ElementRef }) alert?: ElementRef<HTMLOntarioErrorAlertElement>;
	@ViewChild('name', { read: ElementRef }) name?: ElementRef<HTMLOntarioInputElement>;
	@ViewChild('region', { read: ElementRef }) region?: ElementRef<HTMLOntarioDropdownListElement>;
	@ViewChild('contact', { read: ElementRef }) contact?: ElementRef<HTMLOntarioRadioButtonsElement>;
	@ViewChild('date', { read: ElementRef }) date?: ElementRef<HTMLOntarioDateInputElement>;
	@ViewChild('nativeEmail', { read: ElementRef }) nativeEmail?: ElementRef<HTMLInputElement>;

	errors: FormErrors = {};
	result = '';
	attempted = false;
	announceNative = false;
	showDate = true;
	readonly skipInternalDateValidation = () => ({ dayInvalid: false, monthInvalid: false, yearInvalid: false });

	regionOptions = [
		{ value: 'north', label: 'Northern Ontario' },
		{ value: 'south', label: 'Southern Ontario' },
	];

	contactOptions = [
		{ value: 'email', label: 'Email', elementId: 'contact-method-email' },
		{ value: 'phone', label: 'Phone', elementId: 'contact-method-phone' },
	];

	private validate(field: Field): string {
		switch (field) {
			case 'name':
				return this.name?.nativeElement.value?.trim() ? '' : 'Enter your full name.';
			case 'region':
				return this.region?.nativeElement.value ? '' : 'Select a region.';
			case 'contactMethod':
				return this.contact?.nativeElement.value ? '' : 'Select how we should contact you.';
			case 'date': {
				const value = this.date?.nativeElement.value;
				return value && Number(value.slice(0, 4)) >= 999 ? '' : 'Enter a complete, valid requested date.';
			}
			case 'email':
				return this.nativeEmail?.nativeElement.validity.valid
					? ''
					: 'Enter a valid email address, such as name@example.ca.';
		}
	}

	onChange(field: Field): void {
		if (!this.attempted) return;
		this.result = '';
		this.announceNative = field === 'email';
		this.errors = { ...this.errors, [field]: this.validate(field) };
	}

	async onSubmit(event: Event): Promise<void> {
		event.preventDefault();
		this.attempted = true;
		this.result = '';
		await this.alert?.nativeElement.show();

		this.announceNative = false;
		this.errors = {
			name: this.validate('name'),
			region: this.validate('region'),
			contactMethod: this.validate('contactMethod'),
			date: this.validate('date'),
			email: this.validate('email'),
		};
		this.changeDetector.detectChanges();

		// Let Angular push the error messages to the controls before checking their state.
		await new Promise((resolve) => requestAnimationFrame(resolve));
		await new Promise((resolve) => requestAnimationFrame(resolve));

		const odsInvalid = !!(this.errors.name || this.errors.region || this.errors.contactMethod || this.errors.date);
		if (odsInvalid) return;

		await this.alert?.nativeElement.hide();
		if (this.errors.email) {
			this.nativeEmail?.nativeElement.focus();
		} else {
			this.result = 'All fields are valid. This demonstration did not submit any information.';
			this.changeDetector.detectChanges();
		}
	}

	async onReset(event: Event): Promise<void> {
		event.preventDefault();
		this.attempted = false;
		this.announceNative = true;
		await this.alert?.nativeElement.hide();
		this.errors = {};
		if (this.name) this.name.nativeElement.value = '';
		if (this.region) this.region.nativeElement.value = '';
		if (this.contact) this.contact.nativeElement.value = '';
		if (this.nativeEmail) this.nativeEmail.nativeElement.value = '';
		this.showDate = false;
		this.changeDetector.detectChanges();
		this.showDate = true;
		this.result = 'Example reset.';
		this.changeDetector.detectChanges();
	}
}
