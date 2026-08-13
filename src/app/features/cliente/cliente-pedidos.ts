import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { Pedido } from '../../core/models/pedido.model';

@Component({
  selector: 'app-cliente-pedidos',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './cliente-pedidos.html',
  styles: [`
    .pedido-card {
      background: var(--bg-card);
      padding: 15px;
      border-radius: 10px;
      margin-bottom: 10px;
      border-left: 4px solid #f39c12;
      box-shadow: 0 2px 5px rgba(0,0,0,.05);
    }
    .estado-pill {
      color: #fff;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 12px;
    }
    .btn-cancel-order {
      background: var(--danger, #e74c3c);
      color: #fff;
      border: none;
      padding: 8px 15px;
      border-radius: 6px;
      cursor: pointer;
      margin-top: 10px;
      width: 100%;
      font-weight: 600;
    }
  `],
})
export class ClientePedidosComponent implements OnInit, OnDestroy {
  private readonly api = inject(PedidoService);
  private timer?: ReturnType<typeof setInterval>;

  readonly pedidos = signal<Pedido[]>([]);
  readonly msg = signal('');
  readonly toast = signal('');

  ngOnInit(): void {
    this.cargar();
    this.timer = setInterval(() => this.cargar(true), 5000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  cargar(silent = false): void {
    this.api.list().subscribe({
      next: (list) => this.pedidos.set(list),
      error: () => {
        if (!silent) this.msg.set('No se pudieron cargar tus pedidos');
      },
    });
  }

  itemsText(p: Pedido): string {
    return (p.detalles || [])
      .map((d) => `${d.cantidad}x ${d.producto?.nombre || 'Producto'}`)
      .join(', ') || 'Sin detalles';
  }

  estadoLabel(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'en_preparacion':
        return 'En preparación';
      case 'pagado':
        return 'Pagado';
      case 'entregado':
        return 'Entregado';
      case 'cancelado':
        return 'Cancelado';
      default:
        return estado;
    }
  }

  estadoColor(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return '#f39c12';
      case 'en_preparacion':
        return '#3498db';
      case 'entregado':
      case 'pagado':
        return '#27ae60';
      case 'cancelado':
        return '#e74c3c';
      default:
        return '#999';
    }
  }

  cancelar(p: Pedido): void {
    if (!confirm('¿Cancelar este pedido?')) return;
    this.api.updateEstado(p.id, 'cancelado').subscribe({
      next: () => {
        this.toast.set('Pedido cancelado');
        this.cargar(true);
        setTimeout(() => this.toast.set(''), 3000);
      },
      error: (e) => this.msg.set(e.error?.message || 'No se pudo cancelar'),
    });
  }
}
