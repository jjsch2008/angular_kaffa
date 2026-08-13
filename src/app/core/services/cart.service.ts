import { Injectable, computed, signal } from '@angular/core';
import { Producto } from '../models/producto.model';
import { PRODUCTOS_STATIC, ProductoStatic } from './productos-static.data';

export interface CartItem {
  key: string;
  producto_id: number;
  nombre: string;
  precio: number;
  qty: number;
  note: string;
  imagen?: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartItem[]>([]);
  readonly items = this.itemsSignal.asReadonly();
  readonly openCart = signal(false);
  readonly openPayment = signal(false);

  readonly count = computed(() => this.itemsSignal().reduce((s, i) => s + i.qty, 0));
  readonly total = computed(() => this.itemsSignal().reduce((s, i) => s + i.precio * i.qty, 0));

  add(producto: Producto | ProductoStatic, qty = 1, note = ''): void {
    const id = producto.id;
    const nombre = producto.nombre;
    const precio =
      'precio_venta' in producto
        ? Number(producto.precio_venta)
        : Number((producto as ProductoStatic).precio);
    const imagen =
      'imagen' in producto ? (producto as ProductoStatic).imagen : undefined;
    const key = `${id}::${note.trim()}`;
    const current = [...this.itemsSignal()];
    const idx = current.findIndex((i) => i.key === key);
    if (idx >= 0) {
      current[idx] = { ...current[idx], qty: current[idx].qty + qty };
    } else {
      current.push({ key, producto_id: id, nombre, precio, qty, note, imagen });
    }
    this.itemsSignal.set(current);
  }

  remove(key: string): void {
    this.itemsSignal.set(this.itemsSignal().filter((i) => i.key !== key));
  }

  clear(): void {
    this.itemsSignal.set([]);
  }

  /** Fallback catálogo estático si API vacía */
  staticFallback(): ProductoStatic[] {
    return PRODUCTOS_STATIC;
  }
}
