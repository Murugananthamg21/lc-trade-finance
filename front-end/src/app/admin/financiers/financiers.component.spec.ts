import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { FinanciersComponent } from './financiers.component';
import { AuthService } from '../../shared/services/auth.service';

describe('FinanciersComponent', () => {
  let component: FinanciersComponent;
  let fixture: ComponentFixture<FinanciersComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['getFinanciersList']);
    authServiceSpy.getFinanciersList.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [FinanciersComponent],
      providers: [{ provide: AuthService, useValue: authServiceSpy }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinanciersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load financiers on init', () => {
    const financiers = [
      {
        email: 'bank@gmail.com',
        fullName: 'bala',
        isActive: false,
        bankName: 'Bank',
        branch: 'aas',
        country: null,
        swiftCode: '3434',
      },
    ];

    authServiceSpy.getFinanciersList.and.returnValue(of(financiers));

    component.ngOnInit();

    expect(authServiceSpy.getFinanciersList).toHaveBeenCalled();
    expect(component.financiers).toEqual(financiers);
  });
});
