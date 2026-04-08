import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { OffersAcceptedComponent } from './offers-accepted.component';
import { AuthService } from '../../shared/services/auth.service';

describe('OffersAcceptedComponent', () => {
  let component: OffersAcceptedComponent;
  let fixture: ComponentFixture<OffersAcceptedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OffersAcceptedComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getExporterAcceptedOffersList: () => of([]),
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

    fixture = TestBed.createComponent(OffersAcceptedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
