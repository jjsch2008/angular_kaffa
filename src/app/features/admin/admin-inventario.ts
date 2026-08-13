import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { Insumo } from '../../core/models/producto.model';

@Component({
  selector: 'app-admin-inventario',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="box">
      <div class="box-top">
        <h3><i class="fa-solid fa-boxes-stacked"></i> Inventario de insumos</h3>
        <button class="btn-primary" type="button" (click)="openNew()"><i class="fa-solid fa-plus"></i> Nuevo</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Stock</th><th>Mínimo</th><th>Unidad</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            @for (i of insumos(); track i.id) {
              <tr>
                <td><b>{{ i.nombre }}</b></td>
                <td>{{ i.stock_actual }}</td>
                <td>{{ i.stock_minimo ?? '—' }}</td>
                <td>{{ i.unidad_medida || '—' }}</td>
                <td>
                  <span class="badge" [class.badge-danger]="i.stock_actual<=0" [class.badge-warning]="i.stock_actual>0 && i.stock_actual<=(i.stock_minimo||5)" [class.badge-success]="i.stock_actual>(i.stock_minimo||5)">
                    {{ i.stock_actual<=0 ? 'Agotado' : (i.stock_actual<=(i.stock_minimo||5) ? 'Bajo' : 'OK') }}
                  </span>
                </td>
                <td>
                  <button class="btn-icon edit" type="button" (click)="openEdit(i)"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn-icon delete" type="button" (click)="remove(i)"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6"><p class="text-muted" style="text-align:center;padding:20px">Sin insumos</p></td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (msg()) { <p>{{ msg() }}</p> }
    </div>

    @if (modal()) {
      <div class="modal-overlay open" (click)="modal.set(false)">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <button class="modal-close" type="button" (click)="modal.set(false)">&times;</button>
          <h2>{{ editId ? 'Editar' : 'Nuevo' }} Insumo</h2>
          <div class="form-group"><label>Nombre</label><input [(ngModel)]="form.nombre" name="n" /></div>
          <div class="form-row">
            <div class="form-group"><label>Stock</label><input type="number" [(ngModel)]="form.stock_actual" name="s" /></div>
            <div class="form-group"><label>Mínimo</label><input type="number" [(ngModel)]="form.stock_minimo" name="m" /></div>
          </div>
          <div class="form-group"><label>Unidad</label><input [(ngModel)]="form.unidad_medida" name="u" placeholder="kg, lt..." /></div>
          <div class="form-actions">
            <button class="btn-secondary" type="button" (click)="modal.set(false)">Cancelar</button>
            <button class="btn-primary" type="button" (click)="save()">Guardar</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminInventarioComponent implements OnInit {
  private readonly api = inject(ProductoService);
  readonly insumos = signal<Insumo[]>([]);
  readonly modal = signal(false);
  readonly msg = signal('');
  editId: number | null = null;
  form: Partial<Insumo> = { nombre: '', stock_actual: 0, stock_minimo: 5, unidad_medida: 'kg' };

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.api.listInsumos().subscribe({
      next: (i) => this.insumos.set(i),
      error: () => this.msg.set('Error cargando insumos'),
    });
  }

  openNew(): void {
    this.editId = null;
    this.form = { nombre: '', stock_actual: 0, stock_minimo: 5, unidad_medida: 'kg' };
    this.modal.set(true);
  }

  openEdit(i: Insumo): void {
    this.editId = i.id;
    this.form = { ...i };
    this.modal.set(true);
  }

  save(): void {
    const req = this.editId
      ? this.api.updateInsumo(this.editId, this.form)
      : this.api.createInsumo(this.form);
    req.subscribe({
      next: () => { this.modal.set(false); this.cargar(); },
      error: (e) => this.msg.set(e.error?.message || 'Error'),
    });
  }

  remove(i: Insumo): void {
    if (!confirm('¿Eliminar?')) return;
    this.api.deleteInsumo(i.id).subscribe({ next: () => this.cargar() });
  }
}
