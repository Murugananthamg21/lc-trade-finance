import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { FinancierLoanListComponent } from './financier-loan-list.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinancierLoanListComponent', () => {
  let component: FinancierLoanListComponent;
  let fixture: ComponentFixture<FinancierLoanListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancierLoanListComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getLcList: () => of([]),
          },
        },
        {
          provide: ToastrService,
          useValue: {
            error: jasmine.createSpy('error'),
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: jasmine.createSpy('navigate'),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinancierLoanListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
