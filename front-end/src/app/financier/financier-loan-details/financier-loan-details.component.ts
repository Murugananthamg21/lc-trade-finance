import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { ModalComponent } from '../../shared/components/ui/modal/modal.component';
import { AuthService } from '../../shared/services/auth.service';

interface LoanDocument {
  documentType: string;
  filePath: string;
  uploadedAt: string;
}

interface LoanExporter {
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  companyName: string | null;
  iecCode: string | null;
  country: string | null;
  bankName: string | null;
  branch: string | null;
  swiftCode: string | null;
  createDate: string;
  updatedDate: string | null;
}

interface LoanDetails {
  id: number;
  exporterId: number;
  lcNumber: string;
  importerName: string;
  importerCountry: string;
  productDescription: string;
  amount: number;
  currency: string;
  shipmentDate: string;
  expiryDate: string;
  status: string;
  createdAt: string;
  isDeleted: boolean;
  exporter: LoanExporter | null;
  documents: LoanDocument[];
}

@Component({
  selector: 'app-financier-loan-details',
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, DatePipe, PageBreadcrumbComponent, ModalComponent],
  templateUrl: './financier-loan-details.component.html',
  styleUrl: './financier-loan-details.component.css',
})
export class FinancierLoanDetailsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  loanDetails: LoanDetails | null = null;
  isLoading = false;
  isOfferModalOpen = false;
  isSubmittingOffer = false;

  readonly offerForm = this.fb.group({
    lcRequestId: this.fb.control(0, { nonNullable: true, validators: [Validators.required] }),
    bankId: this.fb.control(0, { nonNullable: true, validators: [Validators.required] }),
    interestRate: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    amountOffered: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    processingFee: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    validUntil: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    const loanId = Number(this.route.snapshot.paramMap.get('id'));

    if (!loanId) {
      this.toaster.error('Invalid loan selected.');
      this.router.navigate(['/bank/loan-list']);
      return;
    }

    this.loadLoanDetails(loanId);
  }

  backToList(): void {
    this.router.navigate(['/bank/loan-list']);
  }

  openOfferModal(): void {
    if (!this.loanDetails) {
      return;
    }

    const bankId = Number(this.authService.userDetails?.id ?? 0);

    this.offerForm.reset({
      lcRequestId: this.loanDetails.id,
      bankId,
      interestRate: null,
      amountOffered: this.loanDetails.amount,
      processingFee: null,
      validUntil: '',
    });

    this.isOfferModalOpen = true;
  }

  closeOfferModal(): void {
    this.isOfferModalOpen = false;
  }

  get documentCount(): number {
    return this.loanDetails?.documents?.length ?? 0;
  }

  getDocumentTitle(documentType: string): string {
    switch (documentType) {
      case 'LC_DOCUMENT':
        return 'LC Document';
      case 'SUPPORTING_DOCUMENT':
        return 'Supporting Document';
      case 'INVOICE_DOCUMENT':
        return 'Invoice Document';
      default:
        return documentType.replace(/_/g, ' ');
    }
  }

  viewDocument(filePath: string): void {
    const documentUrl = this.authService.getDocumentFileUrl(filePath);

    if (!documentUrl) {
      this.toaster.error('Document URL is not available.');
      return;
    }

    window.open(documentUrl, '_blank', 'noopener,noreferrer');
  }

  async downloadDocument(filePath: string, documentType: string): Promise<void> {
    const documentUrl = this.authService.getDocumentFileUrl(filePath);

    if (!documentUrl) {
      this.toaster.error('Document URL is not available.');
      return;
    }

    try {
      const response = await fetch(documentUrl);

      if (!response.ok) {
        throw new Error('download_failed');
      }

      const fileBlob = await response.blob();
      const objectUrl = window.URL.createObjectURL(fileBlob);
      const link = document.createElement('a');

      link.href = objectUrl;
      link.download = this.buildDownloadName(filePath, documentType);
      link.click();

      window.URL.revokeObjectURL(objectUrl);
    } catch {
      this.toaster.error('Unable to download the document.');
    }
  }

  submitOffer(): void {
    if (!this.loanDetails) {
      return;
    }

    if (this.offerForm.invalid) {
      this.offerForm.markAllAsTouched();
      return;
    }

    const confirmed = window.confirm('Are you submit the offer?');

    if (!confirmed) {
      return;
    }

    const value = this.offerForm.getRawValue();

    this.isSubmittingOffer = true;

    this.authService
      .submitBankOffer({
        lcRequestId: value.lcRequestId,
        bankId: value.bankId,
        interestRate: Number(value.interestRate),
        amountOffered: Number(value.amountOffered),
        processingFee: Number(value.processingFee),
        validUntil: new Date(value.validUntil).toISOString(),
      })
      .pipe(finalize(() => (this.isSubmittingOffer = false)))
      .subscribe({
        next: () => {
          this.toaster.success('Offer submitted successfully.');
          this.closeOfferModal();
          this.router.navigate(['/bank/loan-offers']);
        },
        error: () => {
          this.toaster.error('Unable to submit the offer.');
        },
      });
  }

  isOfferFieldInvalid(fieldName: keyof typeof this.offerForm.controls): boolean {
    const control = this.offerForm.controls[fieldName];
    return control.invalid && (control.dirty || control.touched);
  }

  private loadLoanDetails(id: number): void {
    this.isLoading = true;

    this.authService
      .getLcDetails(id)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (loan) => {
          this.loanDetails = loan;
        },
        error: () => {
          this.loanDetails = null;
          this.toaster.error('Unable to load loan details.');
        },
      });
  }

  private buildDownloadName(filePath: string, documentType: string): string {
    const extensionMatch = filePath.match(/\.[a-z0-9]+$/i);
    const extension = extensionMatch?.[0] ?? '';
    const baseName = this.getDocumentTitle(documentType).toLowerCase().replace(/\s+/g, '-');

    return `${baseName}${extension}`;
  }
}
