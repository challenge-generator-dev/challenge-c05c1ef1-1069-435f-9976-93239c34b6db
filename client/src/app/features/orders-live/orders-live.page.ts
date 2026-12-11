import {
  ChangeDetectionStrategy,
  Component,
  inject,
  type OnDestroy,
  type OnInit,
  type Signal,
} from '@angular/core';

import type { OrdersLiveViewModel } from '../../core/models/orders-live-view-model.model';
import { OrdersLiveStore } from '../../core/orders-live.store';

@Component({
  selector: 'app-orders-live-page',
  standalone: true,
  imports: [],
  template: `
    <main class="orders-live-page">
      <h1>Pedidos en vivo</h1>

      <!--
        TODO(reto): presenta el estado de la conexión, el último error y las
        órdenes disponibles a partir del viewModel expuesto por esta página.
      -->
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersLivePage implements OnInit, OnDestroy {
  private readonly store = inject(OrdersLiveStore);

  protected readonly viewModel: Signal<OrdersLiveViewModel> = this.store.viewModel;

  ngOnInit(): void {
    // TODO(reto): abre la conexión con el stream de órdenes una sola vez.
  }

  ngOnDestroy(): void {
    // TODO(reto): cierra la suscripción y libera los recursos de la conexión.
  }
}