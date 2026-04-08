import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { FinancierLoanOffersComponent } from './financier-loan-offers.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinancierLoanOffersComponent', () => {
  let component: FinancierLoanOffersComponent;
  let fixture: ComponentFixture<FinancierLoanOffersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancierLoanOffersComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getBankOffersList: () => of([]),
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

    fixture = TestBed.createComponent(FinancierLoanOffersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
