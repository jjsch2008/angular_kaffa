import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { Pedido, PedidoEstado } from '../../core/models/pedido.model';

@Component({
  selector: 'app-admin-pedidos',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="box">
      <div class="box-top"><h3><i class="fa-solid fa-clipboard-list"></i> Pedidos</h3>
        <button class="btn-primary" type="button" (click)="cargar()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>ID</th><th>Cliente</th><th>Barista</th><th>Total</th><th>Estado</th><th>Fecha</th><th>Acciones</th></tr></thead>
          <tbody>
            @for (p of pedidos(); track p.id) {
              <tr>
                <td><b>#{{ p.id }}</b></td>
                <td>{{ p.cliente?.nombre || p.cliente_id || '—' }}</td>
                <td>{{ p.barista?.nombre || p.barista_id || '—' }}</td>
                <td>{{ p.total | currency:'COP':'symbol-narrow':'1.0-0' }}</td>
                <td><span class="badge badge-info">{{ p.estado }}</span></td>
                <td>{{ p.created_at | date:'short' }}</td>
                <td style="display:flex;gap:4px;flex-wrap:wrap">
                  @if (p.estado === 'pendiente') {
                    <button class="btn-icon edit" type="button" title="Preparar" (click)="setEstado(p,'en_preparacion')"><i class="fa-solid fa-blender"></i></button>
                    <button class="btn-icon delete" type="button" title="Cancelar" (click)="setEstado(p,'cancelado')"><i class="fa-solid fa-ban"></i></button>
                  }
                  @if (p.estado === 'en_preparacion') {
                    <button class="btn-icon edit" type="button" title="Entregar" (click)="setEstado(p,'entregado')"><i class="fa-solid fa-check"></i></button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7"><p class="text-muted" style="text-align:center;padding:20px">Sin pedidos</p></td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (msg()) { <p style="margin-top:10px;color:var(--danger)">{{ msg() }}</p> }
    </div>
  `,
})
export class AdminPedidosComponent implements OnInit {
  private readonly api = inject(PedidoService);
  readonly pedidos = signal<Pedido[]>([]);
  readonly msg = signal('');

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.api.list().subscribe({
      next: (l) => this.pedidos.set(l),
      error: () => this.msg.set('Error cargando pedidos'),
    });
  }

  setEstado(p: Pedido, estado: PedidoEstado): void {
    this.api.updateEstado(p.id, estado).subscribe({
      next: () => this.cargar(),
      error: (e) => this.msg.set(e.error?.message || 'No se pudo actualizar'),
    });
  }
}
