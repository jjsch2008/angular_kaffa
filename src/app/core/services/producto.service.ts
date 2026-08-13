import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Categoria, Producto, MedioPago, Insumo } from '../models/producto.model';
import { PaginatedResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly api = inject(ApiService);

  catalogoPublico(params?: Record<string, string | number>): Observable<Producto[]> {
    return this.api.getList<Producto>('/catalogo/productos', { per_page: 100, ...params });
  }

  categoriasPublicas(): Observable<Categoria[]> {
    return this.api.getList<Categoria>('/catalogo/categorias', { per_page: 100 });
  }

  mediosPagoPublicos(): Observable<MedioPago[]> {
    return this.api.getList<MedioPago>('/catalogo/medios-pago', { per_page: 100 });
  }

  list(params?: Record<string, string | number>): Observable<Producto[]> {
    return this.api.getList<Producto>('/productos', { per_page: 100, ...params });
  }

  create(data: Partial<Producto>): Observable<Producto> {
    return this.api.post<Producto | { data: Producto }>('/productos', data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Producto }).data : (r as Producto)))
    );
  }

  update(id: number, data: Partial<Producto>): Observable<Producto> {
    return this.api.put<Producto | { data: Producto }>(`/productos/${id}`, data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Producto }).data : (r as Producto)))
    );
  }

  delete(id: number): Observable<unknown> {
    return this.api.delete(`/productos/${id}`);
  }

  listInsumos(params?: Record<string, string | number>): Observable<Insumo[]> {
    return this.api.getList<Insumo>('/insumos', { per_page: 100, ...params });
  }

  createInsumo(data: Partial<Insumo>): Observable<Insumo> {
    return this.api.post<Insumo | { data: Insumo }>('/insumos', data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Insumo }).data : (r as Insumo)))
    );
  }

  updateInsumo(id: number, data: Partial<Insumo>): Observable<Insumo> {
    return this.api.put<Insumo | { data: Insumo }>(`/insumos/${id}`, data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: Insumo }).data : (r as Insumo)))
    );
  }

  deleteInsumo(id: number): Observable<unknown> {
    return this.api.delete(`/insumos/${id}`);
  }

  listCategorias(): Observable<Categoria[]> {
    return this.api.getList<Categoria>('/categorias', { per_page: 100 });
  }
}
