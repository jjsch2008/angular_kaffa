import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { TurnoService, TurnoTipo } from '../../core/services/turno.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-barista-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './barista-layout.html',
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        max-height: 100dvh;
        overflow: hidden;
      }
      .turno-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: min(320px, 100%);
        margin-top: 8px;
      }
      .turno-hint {
        font-size: 13px;
        opacity: 0.85;
        margin: 0 0 4px;
        line-height: 1.4;
      }
      .turno-error {
        color: #ffb4b4;
        font-size: 13px;
        margin-top: 8px;
        max-width: 360px;
      }
      .btn-iniciar-turno:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        transform: none !important;
      }
    `,
  ],
})
export class BaristaLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly turnos = inject(TurnoService);

  readonly sidebarOpen = signal(false);
  readonly profileOpen = signal(false);
  readonly profileModal = signal(false);
  readonly turnoActivo = signal(false);
  readonly turnoTipo = signal('—');
  readonly turnoMsg = signal('');
  readonly tipoSugerido = signal<'mañana' | 'tarde' | null>(null);
  readonly loadingTurno = signal(false);
  readonly turnoError = signal('');

  readonly puedeAM = computed(() => this.tipoSugerido() === 'mañana');
  readonly puedePM = computed(() => this.tipoSugerido() === 'tarde');

  nombre = 'Barista';
  email = '';
  avatar = '';

  ngOnInit(): void {
    document.body.classList.add('dashboard-page');
    document.body.classList.remove('login-page', 'home-page');
    const u = this.auth.user();
    this.nombre = u?.nombre || 'Barista';
    this.email = u?.correo || '';
    this.avatar =
      u?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(this.nombre)}&background=293f2c&color=fff`;
    this.refreshTurno();
  }

  refreshTurno(): void {
    this.turnoError.set('');
    this.turnos.activo().subscribe({
      next: (r) => {
        this.turnoActivo.set(!!r.turno_activo);
        this.tipoSugerido.set(r.tipo_sugerido ?? null);
        const tipo = r.turno_info?.tipo;
        this.turnoTipo.set(this.labelTipo(tipo) || '—');
        if (r.turno_activo) {
          this.turnoMsg.set(`Turno ${this.labelTipo(tipo)} activo`);
        } else if (r.tipo_sugerido === 'mañana') {
          this.turnoMsg.set('Horario AM disponible (07:00 - 13:00). Inicia tu turno para operar.');
        } else if (r.tipo_sugerido === 'tarde') {
          this.turnoMsg.set('Horario PM disponible (13:00 - 18:00). Inicia tu turno para operar.');
        } else {
          this.turnoMsg.set('Fuera del horario laboral (07:00 - 18:00).');
        }
      },
      error: () => {
        this.turnoActivo.set(false);
        this.turnoMsg.set('No se pudo verificar el turno');
        this.tipoSugerido.set(null);
      },
    });
  }

  iniciarTurno(tipo: TurnoTipo): void {
    this.loadingTurno.set(true);
    this.turnoError.set('');
    this.turnos.iniciar(tipo).subscribe({
      next: (res) => {
        this.loadingTurno.set(false);
        this.turnoActivo.set(true);
        this.turnoTipo.set(this.labelTipo(res.turno_info?.tipo));
        this.turnoMsg.set(res.message || 'Turno iniciado');
        this.refreshTurno();
      },
      error: (err: HttpErrorResponse) => {
        this.loadingTurno.set(false);
        this.turnoError.set(
          err.error?.message ||
            (err.status === 0
              ? 'No hay conexión con el backend.'
              : 'No se pudo iniciar el turno.')
        );
      },
    });
  }

  labelTipo(tipo?: string | null): string {
    if (!tipo) return '—';
    if (tipo === 'mañana' || tipo === 'AM' || tipo === 'am') return 'AM';
    if (tipo === 'tarde' || tipo === 'PM' || tipo === 'pm') return 'PM';
    return tipo.toUpperCase();
  }

  saveProfile(): void {
    this.auth.updateLocalUser({ nombre: this.nombre, correo: this.email, avatar: this.avatar });
    this.profileModal.set(false);
  }

  onAvatar(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => (this.avatar = String(reader.result));
    reader.readAsDataURL(file);
  }

  ngOnDestroy(): void {
    document.body.classList.remove('dashboard-page');
  }
}
