import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ExportersComponent } from './exporters.component';
import { AuthService } from '../../shared/services/auth.service';

describe('ExportersComponent', () => {
  let component: ExportersComponent;
  let fixture: ComponentFixture<ExportersComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['getExportersList']);
    authServiceSpy.getExportersList.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ExportersComponent],
      providers: [{ provide: AuthService, useValue: authServiceSpy }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExportersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load exporters on init', () => {
    const exporters = [
      {
        email: 'exporter@gmail.com',
        fullName: 'Murugan',
        isActive: false,
        companyName: 'UK',
        country: '123234',
        iecCode: '1212',
      },
    ];

    authServiceSpy.getExportersList.and.returnValue(of(exporters));

    component.ngOnInit();

    expect(authServiceSpy.getExportersList).toHaveBeenCalled();
    expect(component.exporters).toEqual(exporters);
  });
});
