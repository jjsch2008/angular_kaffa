export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio_venta: number;
  categoria_id?: number;
  categoria?: Categoria;
  activo?: boolean;
  imagen?: string;
}

export interface Insumo {
  id: number;
  nombre: string;
  unidad_medida?: string;
  stock_actual: number;
  stock_minimo?: number;
  costo_unitario?: number;
}

export interface MedioPago {
  id: number;
  nombre: string;
  es_virtual?: boolean;
}
