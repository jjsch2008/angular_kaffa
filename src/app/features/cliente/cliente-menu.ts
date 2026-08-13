import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { CartService } from '../../core/services/cart.service';
import { PedidoService } from '../../core/services/pedido.service';
import { Producto, MedioPago } from '../../core/models/producto.model';
import { PRODUCTOS_STATIC, ProductoStatic } from '../../core/services/productos-static.data';
import { HttpErrorResponse } from '@angular/common/http';

type MenuItem = Producto | ProductoStatic;

@Component({
  selector: 'app-cliente-menu',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './cliente-menu.html',
})
export class ClienteMenuComponent implements OnInit {
  private readonly productosApi = inject(ProductoService);
  private readonly pedidosApi = inject(PedidoService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  readonly productos = signal<MenuItem[]>([]);
  readonly medios = signal<MedioPago[]>([]);
  readonly usingStatic = signal(false);
  readonly msg = signal('');
  readonly loading = signal(false);

  // product modal
  readonly productModal = signal(false);
  current: MenuItem | null = null;
  qty = 1;
  notes = '';

  // payment
  paymentMethod: 'cash' | 'transfer' = 'cash';
  proofBase64: string | null = null;
  selectedMedioId: number | null = null;

  ngOnInit(): void {
    this.productosApi.list({ per_page: 100 }).subscribe({
      next: (list) => {
        if (list.length) {
          this.productos.set(list);
          this.usingStatic.set(false);
        } else {
          this.productos.set(PRODUCTOS_STATIC);
          this.usingStatic.set(true);
        }
      },
      error: () => {
        this.productos.set(PRODUCTOS_STATIC);
        this.usingStatic.set(true);
      },
    });
    this.productosApi.mediosPagoPublicos().subscribe({
      next: (m) => {
        this.medios.set(m);
        const cash = m.find((x) => /efectivo/i.test(x.nombre));
        this.selectedMedioId = cash?.id || m[0]?.id || null;
      },
      error: () => null,
    });
  }

  priceOf(p: MenuItem): number {
    return 'precio_venta' in p ? Number(p.precio_venta) : Number((p as ProductoStatic).precio);
  }

  imageOf(p: MenuItem): string {
    if ('imagen' in p && (p as ProductoStatic).imagen) return (p as ProductoStatic).imagen;
    return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400';
  }

  openProduct(p: MenuItem): void {
    this.current = p;
    this.qty = 1;
    this.notes = '';
    this.productModal.set(true);
  }

  addToCart(): void {
    if (!this.current) return;
    this.cart.add(this.current, this.qty, this.notes);
    this.productModal.set(false);
    this.msg.set('Agregado al carrito');
    setTimeout(() => this.msg.set(''), 2000);
  }

  setPayment(type: 'cash' | 'transfer'): void {
    this.paymentMethod = type;
    const m = this.medios();
    if (type === 'cash') {
      this.selectedMedioId = m.find((x) => /efectivo/i.test(x.nombre))?.id || m[0]?.id || null;
    } else {
      this.selectedMedioId =
        m.find((x) => /transfer|nequi|móvil|movil|virtual|qr/i.test(x.nombre))?.id ||
        m.find((x) => x.es_virtual)?.id ||
        m[0]?.id ||
        null;
    }
  }

  handleProof(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => (this.proofBase64 = String(reader.result));
    reader.readAsDataURL(file);
  }

  openPayment(): void {
    if (!this.cart.items().length) {
      this.msg.set('Carrito vacío');
      return;
    }
    this.cart.openCart.set(false);
    this.setPayment('cash');
    this.proofBase64 = null;
    this.cart.openPayment.set(true);
  }

  finalize(): void {
    if (this.paymentMethod === 'transfer' && !this.proofBase64) {
      this.msg.set('Sube el comprobante de transferencia.');
      return;
    }
    if (this.usingStatic()) {
      this.msg.set(
        'El catálogo está en modo demostración (API sin productos). El admin debe crear productos en el backend para pedidos reales.'
      );
      return;
    }
    if (!this.selectedMedioId) {
      this.msg.set('No hay medios de pago configurados.');
      return;
    }

    const items = this.cart.items();
    const total = this.cart.total();
    const detalles = items.map((i) => ({
      producto_id: i.producto_id,
      cantidad: i.qty,
      precio_unitario: i.precio,
      subtotal: i.precio * i.qty,
    }));

    const pagos =
      this.paymentMethod === 'transfer'
        ? [
            {
              medio_pago_id: this.selectedMedioId,
              monto: total,
              comprobante_url: this.proofBase64 || undefined,
            },
          ]
        : [
            {
              medio_pago_id: this.selectedMedioId,
              monto: total,
            },
          ];

    // Para efectivo el backend no exige pagos al crear pendiente
    const payload: {
      total: number;
      estado: 'pendiente';
      detalles: typeof detalles;
      pagos?: typeof pagos;
    } = {
      total,
      estado: 'pendiente',
      detalles,
    };

    // Solo adjuntar pagos si transferencia (comprobante). Efectivo se paga en caja.
    if (this.paymentMethod === 'transfer') {
      payload.pagos = pagos;
    }

    this.loading.set(true);
    this.msg.set('');
    this.pedidosApi.create(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.cart.clear();
        this.cart.openPayment.set(false);
        this.msg.set('¡Pedido enviado!');
        this.router.navigateByUrl('/cliente/pedidos');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.msg.set(err.error?.message || 'No se pudo crear el pedido');
      },
    });
  }
}
