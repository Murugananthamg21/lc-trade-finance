import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { AdminDashboardComponent } from './admin-dashboard.component';
import { AuthService } from '../../shared/services/auth.service';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getAdminDashboard: () => of({
              summary: {
                totalExporters: 0,
                totalFinanciers: 0,
                totalAcceptedLoans: 0,
              },
              adminOverviewChart: [],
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

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
