import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';

export interface Caja {
  id: number;
  estado: 'abierta' | 'cerrada' | string;
  monto_apertura?: number;
  monto_cierre_sistema?: number;
  monto_cierre_fisico?: number;
  abierta_por?: number;
  cerrada_por?: number;
  created_at?: string;
}

@Injectable({ providedIn: 'root' })
export class CajaService {
  private readonly api = inject(ApiService);

  list(params?: Record<string, string | number>): Observable<Caja[]> {
    return this.api.getList<Caja>('/cajas', { per_page: 50, ...params });
  }

  abrir(monto_apertura: number): Observable<Caja> {
    return this.api.post<Caja | { data: Caja }>('/cajas', {
      monto_apertura,
      estado: 'abierta',
    }).pipe(map((r) => ('data' in (r as object) ? (r as { data: Caja }).data : (r as Caja))));
  }

  cerrar(id: number, monto_cierre_fisico: number): Observable<Caja> {
    return this.api.put<Caja | { data: Caja }>(`/cajas/${id}`, {
      estado: 'cerrada',
      monto_cierre_fisico,
    }).pipe(map((r) => ('data' in (r as object) ? (r as { data: Caja }).data : (r as Caja))));
  }
}
