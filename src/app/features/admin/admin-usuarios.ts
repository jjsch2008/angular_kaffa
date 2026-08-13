import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../core/services/usuario.service';
import { Rol, User } from '../../core/models/user.model';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="box">
      <div class="box-top">
        <h3><i class="fa-solid fa-users"></i> Usuarios y roles</h3>
        <button class="btn-primary" type="button" (click)="openNew()"><i class="fa-solid fa-plus"></i> Agregar</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Correo</th><th>Roles</th><th>Activo</th><th></th></tr></thead>
          <tbody>
            @for (u of usuarios(); track u.id) {
              <tr>
                <td><b>{{ u.nombre }}</b></td>
                <td>{{ u.correo }}</td>
                <td>{{ roleNames(u) }}</td>
                <td><span class="badge" [class.badge-success]="u.activo" [class.badge-danger]="!u.activo">{{ u.activo ? 'Activo' : 'Inactivo' }}</span></td>
                <td>
                  <button class="btn-icon edit" type="button" (click)="openEdit(u)"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn-icon delete" type="button" (click)="remove(u)"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5"><p class="text-muted" style="text-align:center;padding:20px">Sin usuarios</p></td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (msg()) { <p style="margin-top:8px;color:var(--danger)">{{ msg() }}</p> }
    </div>

    @if (modal()) {
      <div class="modal-overlay open" (click)="modal.set(false)">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <button class="modal-close" type="button" (click)="modal.set(false)">&times;</button>
          <h2>{{ editId ? 'Editar' : 'Nuevo' }} Usuario</h2>
          <div class="form-group"><label>Nombre</label><input [(ngModel)]="form.nombre" name="n" /></div>
          <div class="form-group"><label>Correo</label><input type="email" [(ngModel)]="form.correo" name="c" /></div>
          <div class="form-group"><label>Contraseña {{ editId ? '(opcional)' : '' }}</label><input type="text" [(ngModel)]="form.password" name="p" /></div>
          <div class="form-group">
            <label>Rol</label>
            <select [(ngModel)]="form.rol_id" name="r">
              @for (r of roles(); track r.id) {
                <option [ngValue]="r.id">{{ r.nombre }}</option>
              }
            </select>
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
export class AdminUsuariosComponent implements OnInit {
  private readonly api = inject(UsuarioService);
  readonly usuarios = signal<User[]>([]);
  readonly roles = signal<Rol[]>([]);
  readonly modal = signal(false);
  readonly msg = signal('');
  editId: number | null = null;
  form = { nombre: '', correo: '', password: '', rol_id: 0 as number };

  ngOnInit(): void {
    this.cargar();
    this.api.roles().subscribe({
      next: (r) => {
        this.roles.set(r);
        if (r.length) this.form.rol_id = r.find((x) => x.nombre === 'barista')?.id || r[0].id;
      },
      error: () => null,
    });
  }

  roleNames(u: User): string {
    return (u.roles || []).map((r) => r.nombre).join(', ') || '—';
  }

  cargar(): void {
    this.api.list().subscribe({
      next: (u) => this.usuarios.set(u),
      error: () => this.msg.set('Error cargando usuarios'),
    });
  }

  openNew(): void {
    this.editId = null;
    this.form = {
      nombre: '',
      correo: '',
      password: '',
      rol_id: this.roles().find((r) => r.nombre === 'barista')?.id || this.roles()[0]?.id || 0,
    };
    this.modal.set(true);
  }

  openEdit(u: User): void {
    this.editId = u.id;
    this.form = {
      nombre: u.nombre,
      correo: u.correo,
      password: '',
      rol_id: u.roles?.[0]?.id || 0,
    };
    this.modal.set(true);
  }

  save(): void {
    const payload: {
      nombre: string;
      correo: string;
      password?: string;
      rol_ids: number[];
      activo?: boolean;
    } = {
      nombre: this.form.nombre,
      correo: this.form.correo,
      rol_ids: this.form.rol_id ? [this.form.rol_id] : [],
      activo: true,
    };
    if (this.form.password) payload.password = this.form.password;

    const req = this.editId
      ? this.api.update(this.editId, payload)
      : this.api.create({ ...payload, password: this.form.password || 'Barista1' });

    req.subscribe({
      next: () => { this.modal.set(false); this.cargar(); },
      error: (e) => this.msg.set(e.error?.message || JSON.stringify(e.error?.errors || 'Error')),
    });
  }

  remove(u: User): void {
    if (!confirm(`¿Eliminar a ${u.nombre}?`)) return;
    this.api.delete(u.id).subscribe({ next: () => this.cargar() });
  }
}
