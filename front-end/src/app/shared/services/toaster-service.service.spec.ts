import { TestBed } from '@angular/core/testing';
import { provideToastr } from 'ngx-toastr';

import { ToasterServiceService } from './toaster-service.service';

describe('ToasterServiceService', () => {
  let service: ToasterServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideToastr()],
    });
    service = TestBed.inject(ToasterServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
