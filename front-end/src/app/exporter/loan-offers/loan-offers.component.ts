import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { ModalComponent } from '../../shared/components/ui/modal/modal.component';
import { AuthService } from '../../shared/services/auth.service';

type OfferStatus = 'Pending' | 'Accepted' | 'Rejected' | string;

interface ExporterOfferBankInfo {
  fullName: string;
  bankName: string | null;
  branch: string | null;
  swiftCode: string | null;
  id: number;
}

interface ExporterOfferBankOfferInfo {
  interestRate: number;
  amountOffered: number;
  status: OfferStatus;
  id: number;
}

interface ExporterOffer {
  lcAmount: number;
  currency: string;
  lcNumber: string;
  lcId: number;
  bank: ExporterOfferBankInfo;
  bankOffer: ExporterOfferBankOfferInfo;
}

interface OfferFilters {
  search: string;
  status: string;
}

@Component({
  selector: 'app-loan-offers',
  imports: [
    CommonModule,
    FormsModule,
    PageBreadcrumbComponent,
    ModalComponent,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CurrencyPipe,
  ],
  templateUrl: './loan-offers.component.html',
  styleUrl: './loan-offers.component.css',
})
export class LoanOffersComponent implements OnInit, AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);
  private readonly router = inject(Router);

  displayedColumns: string[] = [
    'actions',
    'lcNumber',
    'requestedAmount',
    'amountOffered',
    'interestRate',
    'banker',
    'bankName',
    'branch',
    'swiftCode',
    'status',
  ];

  offers: ExporterOffer[] = [];
  readonly dataSource = new MatTableDataSource<ExporterOffer>([]);
  readonly statuses = ['All Statuses', 'Pending', 'Accepted', 'Rejected'];

  filters: OfferFilters = {
    search: '',
    status: 'All Statuses',
  };

  isLoading = false;
  isAcceptModalOpen = false;
  isSubmittingAcceptance = false;
  selectedOffer: ExporterOffer | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.dataSource.filterPredicate = (data, filter: string): boolean => {
      const parsedFilter = JSON.parse(filter) as OfferFilters;
      const normalizedSearch = parsedFilter.search.trim().toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        [
          data.lcNumber,
          data.currency,
          data.bank.fullName ?? '',
          data.bank.bankName ?? '',
          data.bank.branch ?? '',
          data.bank.swiftCode ?? '',
          data.bankOffer.status ?? '',
        ].some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesStatus =
        parsedFilter.status === 'All Statuses' || data.bankOffer.status === parsedFilter.status;

      return matchesSearch && matchesStatus;
    };

    this.dataSource.sortingDataAccessor = (item, property): string | number => {
      switch (property) {
        case 'lcNumber':
          return item.lcNumber ?? '';
        case 'requestedAmount':
          return item.lcAmount ?? 0;
        case 'amountOffered':
          return item.bankOffer.amountOffered ?? 0;
        case 'interestRate':
          return item.bankOffer.interestRate ?? 0;
        case 'banker':
          return item.bank.fullName ?? '';
        case 'bankName':
          return item.bank.bankName ?? '';
        case 'branch':
          return item.bank.branch ?? '';
        case 'swiftCode':
          return item.bank.swiftCode ?? '';
        case 'status':
          return item.bankOffer.status ?? '';
        default:
          return '';
      }
    };
  }

  ngOnInit(): void {
    this.loadOffers();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadOffers(): void {
    this.isLoading = true;

    this.authService
      .getExporterOffersList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (offers) => {
          this.offers = offers ?? [];
          this.dataSource.data = this.offers;
          this.applyFilters();
        },
        error: () => {
          this.offers = [];
          this.dataSource.data = [];
          this.toaster.error('Unable to load exporter offers.');
        },
      });
  }

  applyFilters(): void {
    this.dataSource.filter = JSON.stringify(this.filters);

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      status: 'All Statuses',
    };

    this.applyFilters();
  }

  openAcceptModal(offer: ExporterOffer): void {
    this.selectedOffer = offer;
    this.isAcceptModalOpen = true;
  }

  closeAcceptModal(): void {
    if (this.isSubmittingAcceptance) {
      return;
    }

    this.isAcceptModalOpen = false;
    this.selectedOffer = null;
  }

  confirmAcceptOffer(): void {
    if (!this.selectedOffer) {
      return;
    }

    this.isSubmittingAcceptance = true;

    this.authService
      .selectBankOffer({
        bankOfferId: this.selectedOffer.bankOffer.id,
        lcRequestId: this.selectedOffer.lcId,
        bankId: this.selectedOffer.bank.id,
      })
      .pipe(finalize(() => (this.isSubmittingAcceptance = false)))
      .subscribe({
        next: () => {
          this.toaster.success('Offer accepted successfully.');
          this.closeAcceptModal();
          this.router.navigate(['/exporter/offers-accepted']);
        },
        error: () => {
          this.toaster.error('Unable to accept the offer.');
        },
      });
  }

  getStatusClass(status: OfferStatus): string {
    switch (status) {
      case 'Accepted':
      case 'Approved':
        return 'status-approved';
      case 'Rejected':
        return 'status-rejected';
      case 'Under Review':
        return 'status-review';
      default:
        return 'status-pending';
    }
  }
}
