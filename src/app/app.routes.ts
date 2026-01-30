import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'clientes',
    loadComponent: () =>
      import('./pages/clientes/clientes.page').then((m) => m.ClientesPage),
  },
  {
    path: 'clientes/nuevo',
    loadComponent: () =>
      import('./pages/clientes/form-cliente/form-cliente.page').then(
        (m) => m.FormClientePage
      ),
  },
  {
    path: 'vehiculos',
    loadComponent: () =>
      import('./pages/vehiculos/vehiculos.page').then((m) => m.VehiculosPage),
  },
  {
    path: 'form-vehiculo',
    loadComponent: () =>
      import('./pages/vehiculos/form-vehiculo/form-vehiculo.page').then(
        (m) => m.FormVehiculoPage
      ),
  },
  {
    path: 'alquileres',
    loadComponent: () =>
      import('./pages/alquileres/alquileres.page').then(
        (m) => m.AlquileresPage
      ),
  },
  {
    path: 'alquileres/nuevo',
    loadComponent: () =>
      import('./pages/alquileres/nuevo-alquiler/nuevo-alquiler.page').then(
        (m) => m.NuevoAlquilerPage
      ),
  },
  {
    path: 'devoluciones',
    loadComponent: () =>
      import('./pages/devoluciones/devoluciones.page').then(
        (m) => m.DevolucionesPage
      ),
  },
  {
    path: 'reportes',
    loadComponent: () =>
      import('./pages/reportes/reportes.page').then((m) => m.ReportesPage),
  },
];
