import { Component, OnInit, inject, signal } from '@angular/core';
import { ProductoService } from '../../core/services/producto.service';
import { Insumo } from '../../core/models/producto.model';

@Component({
  selector: 'app-barista-inventario',
  standalone: true,
  template: `
    <div class="content-section active">
      <h2 class="section-title">Inventario de Insumos</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Producto</th><th>Stock</th><th>Unidad</th><th>Estado</th></tr></thead>
          <tbody>
            @for (i of insumos(); track i.id) {
              <tr>
                <td><div class="prod-cell"><i class="fa-solid fa-cube"></i> {{ i.nombre }}</div></td>
                <td><strong>{{ i.stock_actual }}</strong></td>
                <td>{{ i.unidad_medida || '—' }}</td>
                <td>
                  <span class="badge-stock" [class.stock-out]="i.stock_actual<=0" [class.stock-low]="i.stock_actual>0 && i.stock_actual<=5" [class.stock-ok]="i.stock_actual>5">
                    {{ i.stock_actual<=0 ? 'Agotado' : (i.stock_actual<=5 ? 'Bajo' : 'Disponible') }}
                  </span>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="4" style="text-align:center;padding:16px">Sin datos / backend</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class BaristaInventarioComponent implements OnInit {
  private readonly api = inject(ProductoService);
  readonly insumos = signal<Insumo[]>([]);
  ngOnInit(): void {
    this.api.listInsumos().subscribe({ next: (i) => this.insumos.set(i), error: () => null });
  }
}
