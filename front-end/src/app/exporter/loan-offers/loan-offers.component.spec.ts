import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { LoanOffersComponent } from './loan-offers.component';
import { AuthService } from '../../shared/services/auth.service';

describe('LoanOffersComponent', () => {
  let component: LoanOffersComponent;
  let fixture: ComponentFixture<LoanOffersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanOffersComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getExporterOffersList: () => of([]),
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: jasmine.createSpy('navigate'),
          },
        },
        {
          provide: ToastrService,
          useValue: {
            error: jasmine.createSpy('error'),
            success: jasmine.createSpy('success'),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanOffersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
