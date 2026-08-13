import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { Pedido } from '../../core/models/pedido.model';

@Component({
  selector: 'app-admin-reportes',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="box">
      <div class="box-top"><h3><i class="fa-solid fa-chart-simple"></i> Resumen de ventas</h3></div>
      <div class="cards-grid" style="margin-top:12px">
        <div class="card"><h3>Entregados</h3><div class="card-val">{{ entregados() }}</div></div>
        <div class="card"><h3>Pendientes</h3><div class="card-val">{{ pendientes() }}</div></div>
        <div class="card"><h3>Cancelados</h3><div class="card-val">{{ cancelados() }}</div></div>
        <div class="card"><h3>Total vendido</h3><div class="card-val">{{ total() | currency:'COP':'symbol-narrow':'1.0-0' }}</div></div>
      </div>
    </div>
  `,
})
export class AdminReportesComponent implements OnInit {
  private readonly api = inject(PedidoService);
  readonly entregados = signal(0);
  readonly pendientes = signal(0);
  readonly cancelados = signal(0);
  readonly total = signal(0);

  ngOnInit(): void {
    this.api.list().subscribe((list: Pedido[]) => {
      this.entregados.set(list.filter((p) => p.estado === 'entregado').length);
      this.pendientes.set(list.filter((p) => p.estado === 'pendiente' || p.estado === 'en_preparacion').length);
      this.cancelados.set(list.filter((p) => p.estado === 'cancelado').length);
      this.total.set(
        list
          .filter((p) => p.estado === 'entregado' || p.estado === 'pagado')
          .reduce((s, p) => s + Number(p.total || 0), 0)
      );
    });
  }
}
