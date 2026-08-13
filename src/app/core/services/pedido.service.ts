import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { CrearPedidoPayload, Pedido, PedidoEstado } from '../models/pedido.model';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly api = inject(ApiService);

  list(params?: Record<string, string | number>): Observable<Pedido[]> {
    return this.api.getList<Pedido>('/pedidos', { per_page: 100, ...params });
  }

  get(id: number): Observable<Pedido> {
    return this.api.get<Pedido | { data: Pedido }>(`/pedidos/${id}`).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Pedido }).data : (r as Pedido)))
    );
  }

  create(payload: CrearPedidoPayload): Observable<Pedido> {
    return this.api.post<Pedido | { data: Pedido }>('/pedidos', payload).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Pedido }).data : (r as Pedido)))
    );
  }

  updateEstado(id: number, estado: PedidoEstado, extra?: Partial<Pedido>): Observable<Pedido> {
    return this.api.put<Pedido | { data: Pedido }>(`/pedidos/${id}`, { estado, ...extra }).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Pedido }).data : (r as Pedido)))
    );
  }

  delete(id: number): Observable<unknown> {
    return this.api.delete(`/pedidos/${id}`);
  }
}
