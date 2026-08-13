import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/public-layout/public-layout').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/public/home/home').then((m) => m.HomeComponent),
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('./features/public/menu/menu').then((m) => m.MenuComponent),
      },
      {
        path: 'eventos',
        loadComponent: () =>
          import('./features/public/eventos/eventos').then((m) => m.EventosComponent),
      },
      {
        path: 'sobre-nosotros',
        loadComponent: () =>
          import('./features/public/sobre-nosotros/sobre-nosotros').then(
            (m) => m.SobreNosotrosComponent
          ),
      },
      {
        path: 'contactos',
        loadComponent: () =>
          import('./features/public/contactos/contactos').then((m) => m.ContactosComponent),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/registro/registro').then((m) => m.RegistroComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('admin')],
    loadComponent: () =>
      import('./features/admin/admin-layout').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/admin-home').then((m) => m.AdminHomeComponent),
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./features/admin/admin-pedidos').then((m) => m.AdminPedidosComponent),
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('./features/admin/admin-productos').then((m) => m.AdminProductosComponent),
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./features/admin/admin-usuarios').then((m) => m.AdminUsuariosComponent),
      },
      {
        path: 'inventario',
        loadComponent: () =>
          import('./features/admin/admin-inventario').then((m) => m.AdminInventarioComponent),
      },
      {
        path: 'reportes',
        loadComponent: () =>
          import('./features/admin/admin-reportes').then((m) => m.AdminReportesComponent),
      },
    ],
  },
  {
    path: 'barista',
    canActivate: [authGuard, roleGuard('barista')],
    loadComponent: () =>
      import('./features/barista/barista-layout').then((m) => m.BaristaLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/barista/barista-pedidos').then((m) => m.BaristaPedidosComponent),
      },
      {
        path: 'inventario',
        loadComponent: () =>
          import('./features/barista/barista-inventario').then(
            (m) => m.BaristaInventarioComponent
          ),
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./features/barista/barista-chat').then((m) => m.BaristaChatComponent),
      },
      {
        path: 'caja',
        loadComponent: () =>
          import('./features/barista/barista-caja').then((m) => m.BaristaCajaComponent),
      },
    ],
  },
  {
    path: 'cliente',
    canActivate: [authGuard, roleGuard('cliente')],
    loadComponent: () =>
      import('./features/cliente/cliente-layout').then((m) => m.ClienteLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/cliente/cliente-menu').then((m) => m.ClienteMenuComponent),
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./features/cliente/cliente-pedidos').then((m) => m.ClientePedidosComponent),
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./features/cliente/cliente-chat').then((m) => m.ClienteChatComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
