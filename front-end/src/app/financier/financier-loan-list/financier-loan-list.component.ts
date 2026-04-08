import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AuthService } from '../../shared/services/auth.service';

type LoanStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | string;

interface LoanApplication {
  id: number;
  exporterId: number;
  lcNumber?: string;
  importerName: string;
  importerCountry: string;
  exporterName?: string;
  companyName?: string;
  iecCode?: string;
  productDescription: string;
  amount: number;
  currency: string;
  shipmentDate: string;
  expiryDate: string;
  status: LoanStatus;
  createdAt: string;
  isDeleted?: boolean;
}

interface LoanFilters {
  search: string;
  status: string;
  currency: string;
  minAmount: number | null;
  maxAmount: number | null;
  shipmentFrom: string;
  shipmentTo: string;
  expiryFrom: string;
  expiryTo: string;
}

@Component({
  selector: 'app-financier-loan-list',
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, PageBreadcrumbComponent],
  templateUrl: './financier-loan-list.component.html',
  styleUrl: './financier-loan-list.component.css',
})
export class FinancierLoanListComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);
  private readonly router = inject(Router);

  loanApplications: LoanApplication[] = [];
  filteredLoans: LoanApplication[] = [];
  readonly statuses = ['All Statuses', 'Pending', 'Under Review', 'Approved', 'Rejected'];

  filters: LoanFilters = this.getDefaultFilters();
  isLoading = false;

  ngOnInit(): void {
    this.loadLoanRequests();
  }

  loadLoanRequests(): void {
    this.isLoading = true;

    this.authService
      .getLcList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (loans) => {
          this.loanApplications = (loans ?? []).filter((loan) => !loan.isDeleted);
          this.applyFilters();
        },
        error: () => {
          this.loanApplications = [];
          this.filteredLoans = [];
          this.toaster.error('Unable to load LC list.');
        },
      });
  }

  applyFilters(): void {
    const normalizedSearch = this.filters.search.trim().toLowerCase();

    this.filteredLoans = this.loanApplications.filter((loan) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          loan.lcNumber,
          loan.importerName,
          loan.importerCountry,
          loan.exporterName,
          loan.companyName,
          loan.iecCode,
          loan.productDescription,
          loan.currency,
          loan.status,
        ]
          .filter((value): value is string => !!value)
          .some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesStatus =
        this.filters.status === 'All Statuses' || loan.status === this.filters.status;

      const matchesCurrency =
        !this.filters.currency ||
        loan.currency.toLowerCase().includes(this.filters.currency.trim().toLowerCase());

      const matchesMinAmount =
        this.filters.minAmount === null || loan.amount >= this.filters.minAmount;

      const matchesMaxAmount =
        this.filters.maxAmount === null || loan.amount <= this.filters.maxAmount;

      const matchesShipmentFrom = this.matchesFromDate(loan.shipmentDate, this.filters.shipmentFrom);
      const matchesShipmentTo = this.matchesToDate(loan.shipmentDate, this.filters.shipmentTo);
      const matchesExpiryFrom = this.matchesFromDate(loan.expiryDate, this.filters.expiryFrom);
      const matchesExpiryTo = this.matchesToDate(loan.expiryDate, this.filters.expiryTo);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCurrency &&
        matchesMinAmount &&
        matchesMaxAmount &&
        matchesShipmentFrom &&
        matchesShipmentTo &&
        matchesExpiryFrom &&
        matchesExpiryTo
      );
    });
  }

  resetFilters(): void {
    this.filters = this.getDefaultFilters();
    this.applyFilters();
  }

  get totalLoanAmount(): number {
    return this.filteredLoans.reduce((total, loan) => total + loan.amount, 0);
  }

  get availableCurrencies(): string[] {
    return [...new Set(this.loanApplications.map((loan) => loan.currency))].sort();
  }

  get hasActiveFilters(): boolean {
    const defaults = this.getDefaultFilters();

    return JSON.stringify(this.filters) !== JSON.stringify(defaults);
  }

  getStatusClass(status: LoanStatus): string {
    switch (status) {
      case 'Approved':
        return 'status-approved';
      case 'Under Review':
        return 'status-review';
      case 'Rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  }

  trackByLoanId(_: number, loan: LoanApplication): number {
    return loan.id;
  }

  viewLoan(loanId: number): void {
    this.router.navigate(['/bank/loan-details', loanId]);
  }

  private getDefaultFilters(): LoanFilters {
    return {
      search: '',
      status: 'All Statuses',
      currency: '',
      minAmount: null,
      maxAmount: null,
      shipmentFrom: '',
      shipmentTo: '',
      expiryFrom: '',
      expiryTo: '',
    };
  }

  private matchesFromDate(dateValue: string, fromDate: string): boolean {
    if (!fromDate) {
      return true;
    }

    return new Date(dateValue).getTime() >= new Date(fromDate).getTime();
  }

  private matchesToDate(dateValue: string, toDate: string): boolean {
    if (!toDate) {
      return true;
    }

    const filterDate = new Date(toDate);
    filterDate.setHours(23, 59, 59, 999);

    return new Date(dateValue).getTime() <= filterDate.getTime();
  }
}
