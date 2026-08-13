import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ProductoService } from '../../core/services/producto.service';
import { Categoria, Producto } from '../../core/models/producto.model';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  template: `
    <div class="box">
      <div class="box-top">
        <h3><i class="fa-solid fa-mug-hot"></i> Productos</h3>
        <button class="btn-primary" type="button" (click)="openNew()"><i class="fa-solid fa-plus"></i> Nuevo</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Activo</th><th></th></tr></thead>
          <tbody>
            @for (p of productos(); track p.id) {
              <tr>
                <td><code>{{ p.id }}</code></td>
                <td><b>{{ p.nombre }}</b></td>
                <td>{{ p.categoria?.nombre || p.categoria_id || '—' }}</td>
                <td>{{ p.precio_venta | currency:'COP':'symbol-narrow':'1.0-0' }}</td>
                <td>{{ p.activo ? 'Sí' : 'No' }}</td>
                <td>
                  <button class="btn-icon edit" type="button" (click)="openEdit(p)"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn-icon delete" type="button" (click)="remove(p)"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6"><p class="text-muted" style="text-align:center;padding:20px">Sin productos en API</p></td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (msg()) { <p style="margin-top:8px">{{ msg() }}</p> }
    </div>

    @if (modal()) {
      <div class="modal-overlay open" (click)="modal.set(false)">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <button class="modal-close" type="button" (click)="modal.set(false)">&times;</button>
          <h2>{{ editId ? 'Editar' : 'Nuevo' }} Producto</h2>
          <div class="form-group"><label>Nombre</label><input [(ngModel)]="form.nombre" name="nombre" /></div>
          <div class="form-group"><label>Descripción</label><input [(ngModel)]="form.descripcion" name="desc" /></div>
          <div class="form-row">
            <div class="form-group"><label>Precio</label><input type="number" [(ngModel)]="form.precio_venta" name="precio" /></div>
            <div class="form-group">
              <label>Categoría</label>
              <select [(ngModel)]="form.categoria_id" name="cat">
                <option [ngValue]="undefined">—</option>
                @for (c of categorias(); track c.id) {
                  <option [ngValue]="c.id">{{ c.nombre }}</option>
                }
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-secondary" type="button" (click)="modal.set(false)">Cancelar</button>
            <button class="btn-primary" type="button" (click)="save()">Guardar</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminProductosComponent implements OnInit {
  private readonly api = inject(ProductoService);
  readonly productos = signal<Producto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly modal = signal(false);
  readonly msg = signal('');
  editId: number | null = null;
  form: Partial<Producto> = { nombre: '', descripcion: '', precio_venta: 0, activo: true };

  ngOnInit(): void {
    this.cargar();
    this.api.listCategorias().subscribe({ next: (c) => this.categorias.set(c), error: () => null });
  }

  cargar(): void {
    this.api.list().subscribe({
      next: (p) => this.productos.set(p),
      error: () => this.msg.set('Error cargando productos (¿backend activo?)'),
    });
  }

  openNew(): void {
    this.editId = null;
    this.form = { nombre: '', descripcion: '', precio_venta: 0, activo: true };
    this.modal.set(true);
  }

  openEdit(p: Producto): void {
    this.editId = p.id;
    this.form = { ...p };
    this.modal.set(true);
  }

  save(): void {
    const req = this.editId
      ? this.api.update(this.editId, this.form)
      : this.api.create(this.form);
    req.subscribe({
      next: () => { this.modal.set(false); this.cargar(); },
      error: (e) => this.msg.set(e.error?.message || 'Error al guardar'),
    });
  }

  remove(p: Producto): void {
    if (!confirm('¿Eliminar producto?')) return;
    this.api.delete(p.id).subscribe({ next: () => this.cargar() });
  }
}
