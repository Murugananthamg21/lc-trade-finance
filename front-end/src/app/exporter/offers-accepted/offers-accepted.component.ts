import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AuthService } from '../../shared/services/auth.service';

type OfferStatus = 'Pending' | 'Accepted' | 'Rejected' | string;

interface AcceptedOfferBankInfo {
  id: number;
  fullName: string;
  bankName: string | null;
  branch: string | null;
  swiftCode: string | null;
}

interface AcceptedOfferBankOfferInfo {
  id: number;
  interestRate: number;
  amountOffered: number;
  status: OfferStatus;
}

interface AcceptedOffer {
  lcAmount: number;
  currency: string;
  lcNumber: string;
  lcId: number;
  bank: AcceptedOfferBankInfo;
  bankOffer: AcceptedOfferBankOfferInfo;
}

interface OfferFilters {
  search: string;
  status: string;
}

@Component({
  selector: 'app-offers-accepted',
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
    CurrencyPipe,
  ],
  templateUrl: './offers-accepted.component.html',
  styleUrl: './offers-accepted.component.css',
})
export class OffersAcceptedComponent implements OnInit, AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  displayedColumns: string[] = [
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

  offers: AcceptedOffer[] = [];
  readonly dataSource = new MatTableDataSource<AcceptedOffer>([]);
  readonly statuses = ['All Statuses', 'Accepted', 'Pending', 'Rejected'];

  filters: OfferFilters = {
    search: '',
    status: 'All Statuses',
  };

  isLoading = false;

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
          data.bank?.fullName ?? '',
          data.bank?.bankName ?? '',
          data.bank?.branch ?? '',
          data.bank?.swiftCode ?? '',
          data.bankOffer?.status ?? '',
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
          return item.bankOffer?.amountOffered ?? 0;
        case 'interestRate':
          return item.bankOffer?.interestRate ?? 0;
        case 'banker':
          return item.bank?.fullName ?? '';
        case 'bankName':
          return item.bank?.bankName ?? '';
        case 'branch':
          return item.bank?.branch ?? '';
        case 'swiftCode':
          return item.bank?.swiftCode ?? '';
        case 'status':
          return item.bankOffer?.status ?? '';
        default:
          return '';
      }
    };
  }

  ngOnInit(): void {
    this.loadAcceptedOffers();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadAcceptedOffers(): void {
    this.isLoading = true;

    this.authService
      .getExporterAcceptedOffersList()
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
          this.toaster.error('Unable to load accepted offers.');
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
