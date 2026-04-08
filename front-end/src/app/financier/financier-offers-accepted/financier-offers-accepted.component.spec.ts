import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { FinancierOffersAcceptedComponent } from './financier-offers-accepted.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinancierOffersAcceptedComponent', () => {
  let component: FinancierOffersAcceptedComponent;
  let fixture: ComponentFixture<FinancierOffersAcceptedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancierOffersAcceptedComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getBankAcceptedOffersList: () => of([]),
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

    fixture = TestBed.createComponent(FinancierOffersAcceptedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
