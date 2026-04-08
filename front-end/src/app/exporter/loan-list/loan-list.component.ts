import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../shared/services/auth.service';

type LoanStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | string;

interface LoanApplication {
  id: number;
  exporterId: number;
  importerName: string;
  importerCountry: string;
  productDescription: string;
  amount: number;
  currency: string;
  shipmentDate: string;
  expiryDate: string;
  status: LoanStatus;
  createdAt: string;
}

interface LoanFilters {
  search: string;
  status: string;
}

@Component({
  selector: 'app-loan-list',
  imports: [
    CommonModule,
    FormsModule,
    PageBreadcrumbComponent,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    CurrencyPipe,
    DatePipe,
    ButtonModule,
  ],
  templateUrl: './loan-list.component.html',
  styleUrl: './loan-list.component.css',
})
export class LoanListComponent implements OnInit, AfterViewInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  displayedColumns: string[] = [
    'actions',
    'importerName',
    'importerCountry',
    'productDescription',
    'amount',
    'shipmentDate',
    'expiryDate',
    'status',
    'createdAt',
  ];

  loanApplications: LoanApplication[] = [];
  readonly dataSource = new MatTableDataSource<LoanApplication>([]);
  readonly statuses = ['All Statuses', 'Pending', 'Under Review', 'Approved', 'Rejected'];

  filters: LoanFilters = {
    search: '',
    status: 'All Statuses',
  };

  isLoading = false;
  deletingLoanId: number | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.dataSource.filterPredicate = (data, filter: string): boolean => {
      const parsedFilter = JSON.parse(filter) as LoanFilters;
      const normalizedSearch = parsedFilter.search.trim().toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        [
          data.importerName,
          data.importerCountry,
          data.productDescription,
          data.currency,
          data.status,
        ].some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesStatus =
        parsedFilter.status === 'All Statuses' || data.status === parsedFilter.status;

      return matchesSearch && matchesStatus;
    };

    this.dataSource.sortingDataAccessor = (item, property): string | number => {
      switch (property) {
        case 'amount':
          return item.amount;
        case 'shipmentDate':
          return new Date(item.shipmentDate).getTime();
        case 'expiryDate':
          return new Date(item.expiryDate).getTime();
        case 'createdAt':
          return new Date(item.createdAt).getTime();
        default:
          return item[property as keyof LoanApplication] as string | number;
      }
    };
  }

  ngOnInit(): void {
    this.loadLoanRequests();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadLoanRequests(): void {
    this.isLoading = true;

    this.authService
      .getLoanRequests()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (loans) => {
          this.loanApplications = loans ?? [];
          this.dataSource.data = this.loanApplications;
          this.applyFilters();
        },
        error: () => {
          this.loanApplications = [];
          this.dataSource.data = [];
          this.toaster.error('Unable to load loan requests.');
        },
      });
  }

  applyFilters(): void {
    this.dataSource.filter = JSON.stringify(this.filters);

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  addLoan(): void {
    this.router.navigate(['exporter/create']);
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      status: 'All Statuses',
    };

    this.applyFilters();
  }

  deleteLoan(id: number): void {
    const confirmed = window.confirm('Delete this loan request?');
    if (!confirmed) {
      return;
    }

    this.deletingLoanId = id;

    this.authService
      .deleteLoanRequest(id)
      .pipe(finalize(() => (this.deletingLoanId = null)))
      .subscribe({
        next: () => {
          this.loanApplications = this.loanApplications.filter((loan) => loan.id !== id);
          this.dataSource.data = this.loanApplications;
          this.applyFilters();
          this.toaster.success('Loan request deleted successfully.');
        },
        error: () => {
          this.toaster.error('Unable to delete loan request.');
        },
      });
  }

  get statusSummary(): Record<string, number> {
    return this.loanApplications.reduce<Record<string, number>>((summary, application) => {
      summary[application.status] = (summary[application.status] ?? 0) + 1;
      return summary;
    }, {});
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
}
