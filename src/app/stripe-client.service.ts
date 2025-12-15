import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment.';

@Injectable({ providedIn: 'root' })
export class StripeClientService {
  constructor(private http: HttpClient) {}

  createPaymentIntent(amount: number): Promise<{ clientSecret: string }> {
    return firstValueFrom(
      this.http.post<{ clientSecret: string }>(
        `${environment.backendUrl}/api/stripe/create-payment-intent`,
        { amount, currency: 'usd' }
      )
    );
  }
}
