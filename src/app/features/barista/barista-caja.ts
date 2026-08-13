import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Caja, CajaService } from '../../core/services/caja.service';
import { PedidoService } from '../../core/services/pedido.service';

@Component({
  selector: 'app-barista-caja',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  template: `
    <div class="content-section active">
      <h2 class="section-title">Arqueo de Caja</h2>
      <div class="caja-container">
        @if (cajaAbierta(); as caja) {
          <p><b>Caja #{{ caja.id }}</b> abierta · Apertura: {{ caja.monto_apertura | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
        } @else {
          <div class="form-group">
            <label>Monto de apertura</label>
            <input type="number" [(ngModel)]="montoApertura" name="ap" />
          </div>
          <button class="btn-cierre" type="button" (click)="abrir()">Abrir Caja</button>
        }

        <div class="form-group" style="margin-top:16px">
          <label>Ventas del sistema (entregados)</label>
          <input type="number" [ngModel]="ventasSistema()" readonly name="vs" />
        </div>
        <div class="form-group">
          <label>Efectivo real</label>
          <input type="number" [(ngModel)]="efectivoReal" name="er" />
        </div>
        <button class="btn-cierre" type="button" (click)="calcular()">Verificar Cierre</button>
        @if (reporte()) {
          <div class="reporte-box" [class.success]="diff()===0" [class.error]="diff()<0" [class.warning]="diff()>0">
            {{ reporte() }}
          </div>
        }
        @if (cajaAbierta()) {
          <button class="btn-cierre" type="button" style="background:var(--danger);margin-top:16px" (click)="cerrar()">
            Cerrar Caja
          </button>
        }
        @if (msg()) { <p style="margin-top:10px;color:var(--danger)">{{ msg() }}</p> }
      </div>
    </div>
  `,
})
export class BaristaCajaComponent implements OnInit {
  private readonly cajaApi = inject(CajaService);
  private readonly pedidosApi = inject(PedidoService);

  readonly cajaAbierta = signal<Caja | null>(null);
  readonly ventasSistema = signal(0);
  readonly diff = signal(0);
  readonly reporte = signal('');
  readonly msg = signal('');
  montoApertura = 50;
  efectivoReal = 0;

  ngOnInit(): void {
    this.cajaApi.list({ estado: 'abierta' }).subscribe({
      next: (list) => this.cajaAbierta.set(list[0] || null),
      error: () => null,
    });
    this.pedidosApi.list({ estado: 'entregado' }).subscribe({
      next: (list) => this.ventasSistema.set(list.reduce((s, p) => s + Number(p.total || 0), 0)),
      error: () => null,
    });
  }

  abrir(): void {
    this.cajaApi.abrir(this.montoApertura).subscribe({
      next: (c) => { this.cajaAbierta.set(c); this.msg.set(''); },
      error: (e) => this.msg.set(e.error?.message || 'No se pudo abrir caja (¿turno activo?)'),
    });
  }

  calcular(): void {
    const base = Number(this.cajaAbierta()?.monto_apertura ?? this.montoApertura);
    const d = this.efectivoReal - (base + this.ventasSistema());
    this.diff.set(d);
    if (d === 0) this.reporte.set('Perfecto: cuadre exacto');
    else if (d < 0) this.reporte.set(`Faltante: $${Math.abs(d).toFixed(2)}`);
    else this.reporte.set(`Sobrante: $${d.toFixed(2)}`);
  }

  cerrar(): void {
    const c = this.cajaAbierta();
    if (!c) return;
    this.cajaApi.cerrar(c.id, this.efectivoReal).subscribe({
      next: () => {
        this.cajaAbierta.set(null);
        this.msg.set('Caja cerrada');
      },
      error: (e) => this.msg.set(e.error?.message || 'Error al cerrar'),
    });
  }
}
