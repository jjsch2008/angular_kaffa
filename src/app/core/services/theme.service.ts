import { Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeSignal = signal<ThemeMode>(this.read());
  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    this.apply(this.themeSignal());
  }

  toggle(): void {
    this.set(this.themeSignal() === 'light' ? 'dark' : 'light');
  }

  set(theme: ThemeMode): void {
    this.themeSignal.set(theme);
    localStorage.setItem('kaffaTheme', theme);
    this.apply(theme);
  }

  private apply(theme: ThemeMode): void {
    document.body.setAttribute('data-theme', theme);
  }

  private read(): ThemeMode {
    const t = localStorage.getItem('kaffaTheme');
    return t === 'dark' ? 'dark' : 'light';
  }
}
