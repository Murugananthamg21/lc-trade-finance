import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { FinancierLoanDetailsComponent } from './financier-loan-details.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinancierLoanDetailsComponent', () => {
  let component: FinancierLoanDetailsComponent;
  let fixture: ComponentFixture<FinancierLoanDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancierLoanDetailsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '4',
              },
            },
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: jasmine.createSpy('navigate'),
          },
        },
        {
          provide: AuthService,
          useValue: {
            getLcDetails: () =>
              of({
                lcNumber: 'LC-001',
                importerName: 'Importer Demo',
                importerCountry: 'United States',
                productDescription: 'Sample product description',
                amount: 1000,
                currency: 'USD',
                shipmentDate: '2026-04-21T05:06:00Z',
                expiryDate: '2026-04-23T05:07:00Z',
                status: 'Pending',
                createdAt: '2026-04-05T05:07:20.600756Z',
                exporter: null,
                documents: [],
              }),
          },
        },
        {
          provide: ToastrService,
          useValue: {
            error: jasmine.createSpy('error'),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinancierLoanDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
