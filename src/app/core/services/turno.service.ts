import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { TurnoInfo } from '../models/user.model';

export type TurnoTipo = 'mañana' | 'tarde' | 'AM' | 'PM';

export interface TurnoActivoResponse {
  turno_activo: boolean;
  turno_info: TurnoInfo | null;
  tipo_sugerido?: 'mañana' | 'tarde' | null;
  horario_am?: { inicio: string; fin: string };
  horario_pm?: { inicio: string; fin: string };
}

export interface Turno {
  id: number;
  fecha: string;
  tipo: string;
  baristas?: unknown[];
}

export interface IniciarTurnoResponse {
  message: string;
  turno_activo: boolean;
  turno_info: TurnoInfo;
}

@Injectable({ providedIn: 'root' })
export class TurnoService {
  private readonly api = inject(ApiService);

  activo(): Observable<TurnoActivoResponse> {
    return this.api.get<TurnoActivoResponse>('/turno-activo');
  }

  /** Barista inicia su turno AM (mañana 7-13) o PM (tarde 13-18) */
  iniciar(tipo: TurnoTipo): Observable<IniciarTurnoResponse> {
    return this.api.post<IniciarTurnoResponse>('/turnos/iniciar', { tipo });
  }

  misTurnos(): Observable<Turno[]> {
    return this.api.getList<Turno>('/mis-turnos', { per_page: 50 });
  }

  list(): Observable<Turno[]> {
    return this.api.getList<Turno>('/turnos', { per_page: 50 });
  }

  create(data: { fecha: string; tipo: string; barista_ids?: number[] }): Observable<Turno> {
    return this.api.post<Turno | { data: Turno }>('/turnos', data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Turno }).data : (r as Turno)))
    );
  }
}
