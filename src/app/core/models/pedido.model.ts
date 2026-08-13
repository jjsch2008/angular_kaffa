import { User } from './user.model';
import { Producto } from './producto.model';

export type PedidoEstado =
  | 'pendiente'
  | 'en_preparacion'
  | 'pagado'
  | 'cancelado'
  | 'entregado';

export interface DetallePedido {
  id?: number;
  pedido_id?: number;
  producto_id: number;
  producto?: Producto;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  notas?: string;
}

export interface PagoPedido {
  id?: number;
  medio_pago_id: number;
  monto: number;
  comprobante_url?: string;
}

export interface Pedido {
  id: number;
  cliente_id?: number | null;
  barista_id?: number | null;
  cliente?: User;
  barista?: User;
  total: number;
  propina?: number;
  estado: PedidoEstado;
  detalles?: DetallePedido[];
  pagos?: PagoPedido[];
  created_at?: string;
  updated_at?: string;
}

export interface CrearPedidoPayload {
  cliente_id?: number;
  barista_id?: number;
  total?: number;
  propina?: number;
  estado?: PedidoEstado;
  caja_id?: number;
  detalles: Array<{
    producto_id: number;
    cantidad: number;
    precio_unitario?: number;
    subtotal?: number;
  }>;
  pagos?: Array<{
    medio_pago_id: number;
    monto: number;
    comprobante_url?: string;
  }>;
}
