import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { FinancierDashboardComponent } from './financier-dashboard.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinancierDashboardComponent', () => {
  let component: FinancierDashboardComponent;
  let fixture: ComponentFixture<FinancierDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancierDashboardComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getFinancierDashboard: () => of({
              summary: {
                totalOfferedLoans: 0,
                acceptedLoans: 0,
                rejectedLoans: 0,
              },
              offeredLoansChart: [],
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
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinancierDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
