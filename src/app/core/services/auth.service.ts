import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse, User, UserRole, TurnoInfo } from '../models/user.model';

const TOKEN_KEY = 'kaffa_token';
const USER_KEY = 'kaffa_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly userSignal = signal<User | null>(this.readUser());
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.tokenSignal() && !!this.userSignal());
  readonly role = computed<UserRole | null>(() => this.resolveRole(this.userSignal()));

  login(correo: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/login`, { correo, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(payload: {
    nombre: string;
    correo: string;
    password: string;
    password_confirmation: string;
  }): Observable<{ message: string; usuario: User }> {
    return this.http.post<{ message: string; usuario: User }>(
      `${environment.apiUrl}/register`,
      payload
    );
  }

  me(): Observable<User | null> {
    if (!this.tokenSignal()) return of(null);
    return this.http.get<User>(`${environment.apiUrl}/me`).pipe(
      tap((u) => {
        this.userSignal.set(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      }),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  logout(): void {
    const token = this.tokenSignal();
    if (token) {
      this.http.post(`${environment.apiUrl}/logout`, {}).subscribe({ error: () => null });
    }
    this.clearSession();
    this.router.navigateByUrl('/');
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  hasRole(role: UserRole | UserRole[]): boolean {
    const current = this.role();
    if (!current) return false;
    return Array.isArray(role) ? role.includes(current) : current === role;
  }

  dashboardRouteForRole(role: UserRole | null = this.role()): string {
    switch (role) {
      case 'admin':
        return '/admin';
      case 'barista':
        return '/barista';
      case 'cliente':
        return '/cliente';
      default:
        return '/';
    }
  }

  updateLocalUser(partial: Partial<User>): void {
    const current = this.userSignal();
    if (!current) return;
    const next = { ...current, ...partial };
    this.userSignal.set(next);
    localStorage.setItem(USER_KEY, JSON.stringify(next));
  }

  private persistSession(res: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, res.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.usuario));
    this.tokenSignal.set(res.access_token);
    this.userSignal.set(res.usuario);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private readUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  private resolveRole(user: User | null): UserRole | null {
    if (!user) return null;
    const names = (user.roles || []).map((r) => r.nombre);
    if (names.includes('admin')) return 'admin';
    if (names.includes('barista')) return 'barista';
    if (names.includes('cliente')) return 'cliente';
    if (user.primary_role) return user.primary_role as UserRole;
    return null;
  }
}
