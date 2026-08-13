import { Component, computed, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PRODUCTOS_STATIC } from '../../../core/services/productos-static.data';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './menu.html',
})
export class MenuComponent {
  readonly categorias = ['Cafés', 'Postres', 'Snacks'] as const;
  readonly filtro = signal<string>('Todos');
  readonly productos = computed(() => {
    const f = this.filtro();
    if (f === 'Todos') return PRODUCTOS_STATIC;
    return PRODUCTOS_STATIC.filter((p) => p.categoria === f);
  });

  setFiltro(c: string): void {
    this.filtro.set(c);
  }
}
