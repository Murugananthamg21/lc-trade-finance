import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';

interface SelectOption<T> {
  label: string;
  value: T;
}

interface CreateLoanPayload {
  exporterId: number;
  importerName: string;
  importerCountry: string;
  productDescription: string;
  amount: number;
  currency: string;
  shipmentDate: string;
  expiryDate: string;
  lcDocument: string;
  invoiceDocument: string;
  supportingDocuments: string[];
}

function dateRangeValidator(control: AbstractControl): ValidationErrors | null {
  const shipmentDate = control.get('shipmentDate')?.value as Date | null;
  const expiryDate = control.get('expiryDate')?.value as Date | null;

  if (!shipmentDate || !expiryDate) {
    return null;
  }

  return expiryDate >= shipmentDate ? null : { invalidDateRange: true };
}

@Component({
  selector: 'app-add',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageBreadcrumbComponent,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    SelectModule,
    TextareaModule,
    ButtonModule,
  ],
  templateUrl: './add.component.html',
  styleUrl: './add.component.css',
})
export class AddComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  @ViewChild('lcDocumentInput') private lcDocumentInput?: ElementRef<HTMLInputElement>;
  @ViewChild('invoiceDocumentInput') private invoiceDocumentInput?: ElementRef<HTMLInputElement>;
  @ViewChild('supportingDocumentsInput')
  private supportingDocumentsInput?: ElementRef<HTMLInputElement>;

  readonly currencyOptions: SelectOption<string>[] = [
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'INR', value: 'INR' },
    { label: 'GBP', value: 'GBP' },
  ];

  readonly countryOptions: SelectOption<string>[] = [
    { label: 'United States', value: 'United States' },
    { label: 'United Arab Emirates', value: 'United Arab Emirates' },
    { label: 'Germany', value: 'Germany' },
    { label: 'France', value: 'France' },
    { label: 'Netherlands', value: 'Netherlands' },
    { label: 'Singapore', value: 'Singapore' },
  ];

  readonly createLoanForm = this.fb.group(
    {
      lcNumber: this.fb.control<string | null>(null, [Validators.required, Validators.min(1)]),
      importerName: this.fb.control('', [Validators.required, Validators.minLength(2)]),
      importerCountry: this.fb.control<string | null>(null, [Validators.required]),
      productDescription: this.fb.control('', [Validators.required, Validators.minLength(10)]),
      amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
      currency: this.fb.control<string | null>('USD', [Validators.required]),
      shipmentDate: this.fb.control<Date | null>(null, [Validators.required]),
      expiryDate: this.fb.control<Date | null>(null, [Validators.required]),
      lcDocument: this.fb.control<File | null>(null),
      invoiceDocument: this.fb.control<File | null>(null),
      supportingDocuments: this.fb.control<File[]>([]),
    },
    { validators: dateRangeValidator },
  );

  submittedPayload: CreateLoanPayload | null = null;

  get submitted(): boolean {
    return !!this.submittedPayload;
  }

  get formControls() {
    return this.createLoanForm.controls;
  }

  get supportingDocumentCount(): number {
    return this.formControls.supportingDocuments.value?.length ?? 0;
  }

  isInvalid(controlName: keyof typeof this.createLoanForm.controls): boolean {
    const control = this.createLoanForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  onFileSelected(
    event: Event,
    controlName: 'lcDocument' | 'invoiceDocument' | 'supportingDocuments',
  ): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];

    if (controlName === 'supportingDocuments') {
      this.formControls.supportingDocuments.setValue(files);
    } else {
      this.formControls[controlName].setValue(files[0] ?? null);
    }

    this.formControls[controlName].markAsDirty();
    this.formControls[controlName].markAsTouched();
  }

  onSubmit(): void {
    if (this.createLoanForm.invalid) {
      this.createLoanForm.markAllAsTouched();
      return;
    }

    const value = this.createLoanForm.getRawValue();

    const formData = new FormData();

    // Convert everything to string
    formData.append('lcNumber', String(value?.lcNumber ?? ''));
    formData.append('importerName', value.importerName ?? '');
    formData.append('importerCountry', value.importerCountry ?? '');
    formData.append('productDescription', value.productDescription ?? '');
    formData.append('amount', String(value.amount ?? 0));
    formData.append('currency', value.currency ?? '');
    formData.append('shipmentDate', value.shipmentDate?.toISOString() ?? '');
    formData.append('expiryDate', value.expiryDate?.toISOString() ?? '');

    // Single file uploads
    if (value.lcDocument) {
      formData.append('lcDocument', value.lcDocument);
    }

    if (value.invoiceDocument) {
      formData.append('invoiceDocument', value.invoiceDocument);
    }

    // Multiple files
    if (value.supportingDocuments && value.supportingDocuments.length > 0) {
      value.supportingDocuments.forEach((file: File, index: number) => {
        formData.append('supportingDocuments', file);
      });
    }

    console.log('FormData ready');

    // API call
    this.authService.createLoan(formData).subscribe({
      next: (res) => {
        this.toaster.success("loan created successfully !");
        this.router.navigate(['/exporter/loan-list']);
      },
      error: (err) => {
        this.toaster.error(err);
      }
    });
  }

  onReset(): void {
    this.createLoanForm.reset({
      lcNumber: null,
      importerName: '',
      importerCountry: null,
      productDescription: '',
      amount: null,
      currency: 'USD',
      shipmentDate: null,
      expiryDate: null,
      lcDocument: null,
      invoiceDocument: null,
      supportingDocuments: [],
    });

    this.clearFileInputs();
    this.submittedPayload = null;
  }

  private clearFileInputs(): void {
    if (this.lcDocumentInput) {
      this.lcDocumentInput.nativeElement.value = '';
    }

    if (this.invoiceDocumentInput) {
      this.invoiceDocumentInput.nativeElement.value = '';
    }

    if (this.supportingDocumentsInput) {
      this.supportingDocumentsInput.nativeElement.value = '';
    }
  }

  back() {
    this.router.navigate(['/exporter/loan-list']);
  }
}
