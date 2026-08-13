import { Component, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { Pedido, PedidoEstado } from '../../core/models/pedido.model';

@Component({
  selector: 'app-barista-pedidos',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './barista-pedidos.html',
})
export class BaristaPedidosComponent implements OnInit, OnDestroy {
  private readonly api = inject(PedidoService);
  private timer?: ReturnType<typeof setInterval>;

  readonly pedidos = signal<Pedido[]>([]);
  readonly msg = signal('');
  readonly loading = signal(false);

  readonly solicitudes = computed(() => this.pedidos().filter((p) => p.estado === 'pendiente'));
  readonly preparacion = computed(() => this.pedidos().filter((p) => p.estado === 'en_preparacion' || p.estado === 'pagado'));
  readonly entregados = computed(() => this.pedidos().filter((p) => p.estado === 'entregado'));

  ngOnInit(): void {
    this.cargar();
    this.timer = setInterval(() => this.cargar(true), 5000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  cargar(silent = false): void {
    if (!silent) this.loading.set(true);
    this.api.list().subscribe({
      next: (list) => {
        this.pedidos.set(list);
        this.loading.set(false);
      },
      error: (e) => {
        this.loading.set(false);
        this.msg.set(e.error?.message || 'Error al cargar pedidos');
      },
    });
  }

  itemsText(p: Pedido): string {
    return (p.detalles || [])
      .map((d) => `${d.cantidad}x ${d.producto?.nombre || 'Producto'}`)
      .join(', ') || 'Sin detalles';
  }

  setEstado(p: Pedido, estado: PedidoEstado): void {
    this.api.updateEstado(p.id, estado).subscribe({
      next: () => this.cargar(true),
      error: (e) => this.msg.set(e.error?.message || 'No se pudo actualizar'),
    });
  }

  cancelar(p: Pedido): void {
    if (!confirm('¿Cancelar este pedido?')) return;
    this.setEstado(p, 'cancelado');
  }
}
