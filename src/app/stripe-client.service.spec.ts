import { TestBed } from '@angular/core/testing';

import { StripeClientService } from './stripe-client.service';

describe('StripeClientService', () => {
  let service: StripeClientService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StripeClientService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
