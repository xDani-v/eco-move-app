// src/app/services/reporte.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class ReporteService {
  constructor(private api: ApiService) {}

  // Clientes que alquilaron más de un vehículo
  getClientesMultiplesAlquileres(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any[] }>(
        'reportes/clientes-multiples-alquileres'
      )
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener reporte');
        })
      );
  }

  // Vehículos más alquilados
  getVehiculosMasAlquilados(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any[] }>(
        'reportes/vehiculos-mas-alquilados'
      )
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener reporte');
        })
      );
  }

  // Alquileres con descuento de cliente frecuente y uso extendido
  getAlquileresConDescuentos(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any[] }>(
        'reportes/alquileres-con-descuentos'
      )
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener reporte');
        })
      );
  }

  // Total recaudado
  getTotalRecaudado(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any }>('reportes/total-recaudado')
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener reporte');
        })
      );
  }

  // Clientes que pagaron multa mayor al depósito
  getClientesMultaMayorDeposito(): Observable<any> {
    return this.api
      .get<{ success: boolean; data: any[] }>(
        'reportes/clientes-multa-mayor-deposito'
      )
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Error al obtener reporte');
        })
      );
  }
}
