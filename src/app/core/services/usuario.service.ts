import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { User, Rol } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly api = inject(ApiService);

  list(params?: Record<string, string | number>): Observable<User[]> {
    return this.api.getList<User>('/usuarios', { per_page: 100, ...params });
  }

  create(data: {
    nombre: string;
    correo: string;
    password: string;
    activo?: boolean;
    rol_ids?: number[];
  }): Observable<User> {
    return this.api.post<User | { data: User }>('/usuarios', data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: User }).data : (r as User)))
    );
  }

  update(id: number, data: Partial<User> & { password?: string; rol_ids?: number[] }): Observable<User> {
    return this.api.put<User | { data: User }>(`/usuarios/${id}`, data).pipe(
      map((r) => ('data' in (r as object) ? (r as { data: User }).data : (r as User)))
    );
  }

  delete(id: number): Observable<unknown> {
    return this.api.delete(`/usuarios/${id}`);
  }

  roles(): Observable<Rol[]> {
    return this.api.getList<Rol>('/roles', { per_page: 50 });
  }
}
