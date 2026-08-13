import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './admin-layout.html',
  styles: [`
    :host {
      display: block;
      height: 100%;
      max-height: 100dvh;
      overflow: hidden;
    }
    
  `],
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly sidebarOpen = signal(false);
  readonly profileOpen = signal(false);
  readonly profileModal = signal(false);
  title = 'Dashboard';

  nombre = '';
  email = '';
  avatar = '';

  ngOnInit(): void {
    document.body.classList.add('dashboard-page');
    document.body.classList.remove('login-page', 'home-page');
    const u = this.auth.user();
    this.nombre = u?.nombre || 'Admin';
    this.email = u?.correo || '';
    this.avatar =
      u?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(this.nombre)}&background=293f2c&color=fff`;
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  setTitle(t: string): void {
    this.title = t;
    this.sidebarOpen.set(false);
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
