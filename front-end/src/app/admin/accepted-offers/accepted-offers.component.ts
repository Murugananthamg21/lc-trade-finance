import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';


type OfferStatus = 'Pending' | 'Accepted' | 'Rejected' | string;

interface AcceptedOfferLcInfo {
  id: number;
  lcNumber: string;
  amount: number;
  currency: string;
  status: string;
  exporterName: string;
  companyName: string;
}

interface BankAcceptedOffer {
  id: number;
  bankId: number;
  amountOffered: number;
  interestRate: number;
  status: OfferStatus;
  lc: AcceptedOfferLcInfo;
}

interface OfferFilters {
  search: string;
  status: string;
}


@Component({
  selector: 'app-accepted-offers',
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
  templateUrl: './accepted-offers.component.html',
  styleUrl: './accepted-offers.component.css',
})
export class AcceptedOffersComponent implements OnInit, AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  displayedColumns: string[] = [
    'lcNumber',
    'exporter',
    'bankId',
    'requestedAmount',
    'amountOffered',
    'interestRate',
    'lcStatus',
    'status',
  ];

  offers: BankAcceptedOffer[] = [];
  readonly dataSource = new MatTableDataSource<BankAcceptedOffer>([]);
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
          data.lc?.lcNumber,
          data.lc?.exporterName,
          data.lc?.companyName,
          data.lc?.currency,
          data.lc?.status,
          data.status,
        ].some((value) => value?.toLowerCase().includes(normalizedSearch));

      const matchesStatus =
        parsedFilter.status === 'All Statuses' || data.status === parsedFilter.status;

      return matchesSearch && matchesStatus;
    };

    this.dataSource.sortingDataAccessor = (item, property): string | number => {
      switch (property) {
        case 'lcNumber':
          return item.lc?.lcNumber ?? '';
        case 'exporter':
          return item.lc?.exporterName ?? '';
        case 'bankId':
          return item.bankId ?? 0;
        case 'requestedAmount':
          return item.lc?.amount ?? 0;
        case 'amountOffered':
          return item.amountOffered;
        case 'interestRate':
          return item.interestRate;
        case 'lcStatus':
          return item.lc?.status ?? '';
        case 'status':
          return item.status;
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
      .getadminAcceptedOffersList()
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
