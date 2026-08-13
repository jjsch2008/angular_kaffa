import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
})
export class RegistroComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly showPassword = signal(false);
  readonly showConfirm = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    password_confirmation: ['', [Validators.required]],
  });

  ngOnInit(): void {
    document.body.classList.add('login-page');
  }

  ngOnDestroy(): void {
    document.body.classList.remove('login-page');
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Completa todos los campos correctamente.');
      return;
    }
    const v = this.form.getRawValue();
    if (v.password !== v.password_confirmation) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.register(v).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.success.set(res.message || 'Registro exitoso');
        setTimeout(() => this.router.navigateByUrl('/login'), 1200);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.mapError(err));
      },
    });
  }

  private mapError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'No se pudo conectar con el backend. ¿Está corriendo en http://127.0.0.1:8000? (php artisan serve)';
    }
    if (err.status === 422) {
      const e = err.error?.errors;
      if (e) {
        const first = Object.values(e).flat()[0];
        if (first) return String(first);
      }
      return err.error?.message || 'Datos inválidos.';
    }
    if (err.status === 429) {
      return 'Demasiados intentos. Espera un minuto.';
    }
    return err.error?.message || err.error?.errors?.correo?.[0] || `Error (${err.status || 'red'}).`;
  }
}
