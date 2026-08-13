import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { ProductoService } from '../../core/services/producto.service';
import { Pedido } from '../../core/models/pedido.model';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="cards-grid">
      <div class="card">
        <div class="card-head"><h3>Ingresos</h3><i class="fa-solid fa-coins" style="color:var(--primary)"></i></div>
        <div class="card-val">{{ ingresos() | currency:'COP':'symbol-narrow':'1.0-0' }}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Pedidos</h3><i class="fa-solid fa-receipt" style="color:var(--warning)"></i></div>
        <div class="card-val">{{ pedidosCount() }}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Usuarios</h3><i class="fa-solid fa-user-plus" style="color:var(--info)"></i></div>
        <div class="card-val">{{ usuariosCount() }}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Productos</h3><i class="fa-solid fa-mug-hot" style="color:var(--success)"></i></div>
        <div class="card-val">{{ productosCount() }}</div>
      </div>
    </div>
    <div class="box" style="margin-top:20px">
      <div class="box-top"><h3><i class="fa-solid fa-clipboard-list"></i> Últimos pedidos</h3></div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>ID</th><th>Cliente</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            @for (p of recientes(); track p.id) {
              <tr>
                <td><b>#{{ p.id }}</b></td>
                <td>{{ p.cliente?.nombre || ('#' + p.cliente_id) }}</td>
                <td>{{ p.total | currency:'COP':'symbol-narrow':'1.0-0' }}</td>
                <td><span class="badge" [class.badge-success]="p.estado==='entregado'" [class.badge-warning]="p.estado==='pendiente'" [class.badge-info]="p.estado==='en_preparacion'">{{ p.estado }}</span></td>
              </tr>
            } @empty {
              <tr><td colspan="4"><p class="text-muted" style="text-align:center;padding:16px">Sin pedidos aún</p></td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminHomeComponent implements OnInit {
  private readonly pedidosApi = inject(PedidoService);
  private readonly usuariosApi = inject(UsuarioService);
  private readonly productosApi = inject(ProductoService);

  readonly ingresos = signal(0);
  readonly pedidosCount = signal(0);
  readonly usuariosCount = signal(0);
  readonly productosCount = signal(0);
  readonly recientes = signal<Pedido[]>([]);

  ngOnInit(): void {
    this.pedidosApi.list().subscribe((list) => {
      this.pedidosCount.set(list.length);
      this.ingresos.set(
        list
          .filter((p) => p.estado === 'entregado' || p.estado === 'pagado')
          .reduce((s, p) => s + Number(p.total || 0), 0)
      );
      this.recientes.set(list.slice(0, 8));
    });
    this.usuariosApi.list().subscribe((u) => this.usuariosCount.set(u.length));
    this.productosApi.list().subscribe((p) => this.productosCount.set(p.length));
  }
}
