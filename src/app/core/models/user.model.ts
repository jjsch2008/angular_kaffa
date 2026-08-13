export interface Rol {
  id: number;
  nombre: 'admin' | 'barista' | 'cliente' | string;
}

export interface User {
  id: number;
  nombre: string;
  correo: string;
  activo?: boolean;
  roles?: Rol[];
  avatar?: string;
  primary_role?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  usuario: User;
  turno_activo?: boolean;
  turno_info?: TurnoInfo | null;
}

export interface TurnoInfo {
  id: number;
  fecha: string;
  tipo: string;
  minutos_restantes?: number | null;
  hora_inicio?: string;
  hora_fin?: string;
}

export type UserRole = 'admin' | 'barista' | 'cliente';
