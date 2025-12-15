import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { loadStripe, Stripe, StripeCardElement, StripeElements } from '@stripe/stripe-js';
import { environment } from '../../../environments/environment.';  // fixed import
import { StripeClientService } from '../../stripe-client.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit, OnDestroy {
  @ViewChild('cardElement', { static: true })
  cardElementRef!: ElementRef<HTMLDivElement>;

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private card: StripeCardElement | null = null;

  public processing = false;
  public message = '';

  // injected Router so you can optionally navigate on success
  constructor(private stripeClient: StripeClientService, private router: Router) {}

  async ngOnInit(): Promise<void> {
    this.stripe = await loadStripe(environment.stripePublishableKey);

    if (!this.stripe) {
      this.message = 'Stripe failed to load.';
      return;
    }

    this.elements = this.stripe.elements();
    this.card = this.elements.create('card');

    setTimeout(() => {
      const el = this.cardElementRef.nativeElement;
      if (this.card && el) {
        this.card.mount(el);
        this.card.on('change', (ev) => {
          this.message = ev.error ? ev.error.message ?? '' : '';
        });
      }
    }, 0);
  }

  ngOnDestroy(): void {
    this.card?.destroy();
  }

  async pay(): Promise<void> {
    if (!this.card) {
      this.message = 'Card element not ready.';
      return;
    }

    this.processing = true;
    this.message = '';

    try {
      const resp = await this.stripeClient.createPaymentIntent(2000);
      const clientSecret = resp.clientSecret;

      if (!this.stripe) throw new Error('Stripe not initialized');

      const result = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: this.card }
      });
debugger;
      if (result.error) {
        this.message = result.error.message ?? 'Payment failed';
      } else if (result.paymentIntent?.status === 'succeeded') {
        this.message = 'Payment succeeded! Thank you.';

        // Simple browser alert
        alert('🎉 Payment successful! Thank you for your purchase.');

        // OPTIONAL: navigate to a success page instead of alerting (uncomment if you have /success route)
        // this.router.navigate(['/success'], { queryParams: { id: result.paymentIntent.id } });

        // OPTIONAL: call backend to record confirmation or show receipt
        // await this.stripeClient.recordPaymentSuccess(result.paymentIntent.id);

      } else {
        this.message = `Payment status: ${result.paymentIntent?.status ?? 'unknown'}`;
      }

    } catch (err: any) {
      this.message = err?.message ?? 'Payment request failed';
      console.error(err);
    } finally {
      this.processing = false;
    }
  }
}
