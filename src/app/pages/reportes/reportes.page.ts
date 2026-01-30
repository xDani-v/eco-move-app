import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonSpinner,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonAvatar,
  IonNote,
  IonBadge,
} from '@ionic/angular/standalone';
import { ReporteService } from '../../services/reporte.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-reportes',
  templateUrl: './reportes.page.html',
  styleUrls: ['./reportes.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonSpinner,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonAvatar,
    IonNote,
    IonBadge,
    CommonModule,
    FormsModule,
  ],
})
export class ReportesPage implements OnInit {
  // Datos para los reportes
  reporte1: any[] = []; // Clientes con múltiples alquileres
  reporte2: any[] = []; // Vehículos más alquilados
  reporte3: any[] = []; // Alquileres con descuentos
  reporte4: any = null; // Total recaudado
  reporte5: any[] = []; // Clientes con multa mayor al depósito

  loading = true;
  segmentoActivo = 'clientesMultiples';

  // Estadísticas generales
  estadisticas = {
    totalAlquileres: 0,
    clientesActivos: 0,
    vehiculosTotales: 0,
    recaudacionHoy: 0,
  };

  constructor(
    private reporteService: ReporteService,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    await this.cargarReportes();
  }

  async cargarReportes() {
    this.loading = true;
    try {
      // Cargar todos los reportes en paralelo
      const [
        clientesMultiples,
        vehiculosMasAlquilados,
        alquileresConDescuentos,
        totalRecaudado,
        clientesMultaMayor,
      ] = await Promise.all([
        this.reporteService.getClientesMultiplesAlquileres().toPromise(),
        this.reporteService.getVehiculosMasAlquilados().toPromise(),
        this.reporteService.getAlquileresConDescuentos().toPromise(),
        this.reporteService.getTotalRecaudado().toPromise(),
        this.reporteService.getClientesMultaMayorDeposito().toPromise(),
      ]);

      // Asignar datos
      this.reporte1 = clientesMultiples || [];
      this.reporte2 = vehiculosMasAlquilados || [];
      this.reporte3 = alquileresConDescuentos || [];
      this.reporte4 = totalRecaudado || null;
      this.reporte5 = clientesMultaMayor || [];

      // Calcular estadísticas
      this.calcularEstadisticas();
    } catch (error) {
      console.error('Error al cargar reportes:', error);
      await this.mostrarError('Error al cargar los reportes');
    } finally {
      this.loading = false;
    }
  }

  // En reportes.page.ts - Agregar este método
  parseFecha(fecha: any): Date | null {
    if (!fecha) return null;

    try {
      // Si es string, intentar parsear
      if (typeof fecha === 'string') {
        // Intentar diferentes formatos
        const parsed = new Date(fecha);

        // Verificar si la fecha es válida
        if (isNaN(parsed.getTime())) {
          // Intentar con formato diferente si es necesario
          const parts = fecha.split('-');
          if (parts.length === 3) {
            return new Date(
              parseInt(parts[0]),
              parseInt(parts[1]) - 1,
              parseInt(parts[2])
            );
          }
          return null;
        }
        return parsed;
      }

      // Si ya es Date, verificar si es válido
      if (fecha instanceof Date) {
        return isNaN(fecha.getTime()) ? null : fecha;
      }

      return null;
    } catch (error) {
      console.warn('Error parseando fecha:', fecha, error);
      return null;
    }
  }

  // En reportes.page.ts - Método corregido
  calcularEstadisticas() {
    try {
      // Calcular total de alquileres
      this.estadisticas.totalAlquileres = this.reporte1.reduce(
        (sum, cliente) => sum + (cliente.total_alquileres || 0),
        0
      );

      // Calcular clientes activos (con al menos 1 alquiler)
      this.estadisticas.clientesActivos = this.reporte1.length;

      // Calcular total de vehículos únicos alquilados
      const vehiculosUnicos = new Set(this.reporte2.map((v) => v.id));
      this.estadisticas.vehiculosTotales = vehiculosUnicos.size;

      // Calcular recaudación de hoy (estimado) - CON VALIDACIÓN
      const hoy = new Date();
      const hoyStr = hoy.toISOString().split('T')[0];

      this.estadisticas.recaudacionHoy = this.reporte3
        .filter((alquiler) => {
          if (!alquiler.fecha_inicio) return false;

          try {
            const fechaInicio = this.parseFecha(alquiler.fecha_inicio);
            if (!fechaInicio) return false;

            const fechaInicioStr = fechaInicio.toISOString().split('T')[0];
            return fechaInicioStr === hoyStr;
          } catch (error) {
            console.warn('Fecha inválida en reporte3:', alquiler.fecha_inicio);
            return false;
          }
        })
        .reduce((sum, alquiler) => sum + (alquiler.total_pagar || 0), 0);
    } catch (error) {
      console.error('Error en calcularEstadisticas:', error);
      // Establecer valores por defecto en caso de error
      this.estadisticas = {
        totalAlquileres: 0,
        clientesActivos: 0,
        vehiculosTotales: 0,
        recaudacionHoy: 0,
      };
    }
  }

  async mostrarDetalleReporte1(cliente: any) {
    const alert = await this.alertController.create({
      header: `Detalle: ${cliente.nombre_completo}`,
      message: `
        <strong>DNI:</strong> ${cliente.dni}<br>
        <strong>Total Alquileres:</strong> ${cliente.total_alquileres}<br>
        <strong>Cliente desde:</strong> ${this.formatFecha(
          cliente.fecha_registro
        )}<br>
        <strong>Estado:</strong> ${
          cliente.es_frecuente ? '⭐ Cliente Frecuente' : 'Cliente Regular'
        }
      `,
      buttons: ['Cerrar'],
    });

    await alert.present();
  }

  async mostrarDetalleReporte2(vehiculo: any) {
    const alert = await this.alertController.create({
      header: `Detalle: ${vehiculo.nombre}`,
      message: `
         Veces alquilado: ${vehiculo.veces_alquilado}
        Total Recaudado: ${this.formatMoneda(vehiculo.total_recaudado)}
        Tarifa promedio: ${this.formatMoneda(vehiculo.tarifa_promedio)}
        Estado actual: ${vehiculo.estado || 'Desconocido'}
      `,
      buttons: ['Cerrar'],
    });

    await alert.present();
  }

  async mostrarDetalleReporte3(alquiler: any) {
    const alert = await this.alertController.create({
      header: `Alquiler con Descuentos`,
      message: `
         Cliente:  ${alquiler.cliente}
        Vehículo: ${alquiler.vehiculo}
        Días: ${alquiler.dias}
        Importe: ${this.formatMoneda(alquiler.importe)}
        Desc. Uso Extendido: ${this.formatMoneda(
          alquiler.descuento_uso_extendido
        )}
        Desc. Cliente Frecuente: ${this.formatMoneda(
          alquiler.descuento_cliente_frecuente
        )}
        Total Pagado: ${this.formatMoneda(alquiler.total_pagar)}
        Fecha: ${this.formatFecha(alquiler.fecha_inicio)}
      `,
      buttons: ['Cerrar'],
    });

    await alert.present();
  }

  async mostrarDetalleReporte5(cliente: any) {
    const alert = await this.alertController.create({
      header: `Cliente con Multa: ${cliente.cliente}`,
      message: `
        Alquiler: ${cliente.codigo_alquiler}
        Días de mora: ${cliente.dias_mora}
        Multa total: ${this.formatMoneda(cliente.multa_retraso)}
        Depósito pagado: ${this.formatMoneda(cliente.deposito)}
        Excedente pagado: ${this.formatMoneda(cliente.excedente_pagado)}
        Total adicional: ${this.formatMoneda(
          cliente.multa_retraso - cliente.deposito
        )}
      `,
      buttons: ['Cerrar'],
    });

    await alert.present();
  }

  formatFecha(fecha: string | Date): string {
    if (!fecha) return 'N/A';
    try {
      const date = new Date(fecha);
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch (error) {
      return 'Fecha inválida';
    }
  }

  formatMoneda(valor: number): string {
    return `$/ ${(valor || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  private toNumber(value: unknown): number {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number' && !isNaN(value)) return value;
    const cleaned = value.toString().replace(/[^\d.-]/g, '');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  }
  // ...existing code...
  formatMonedaSuma(valor1: number | string, valor2: number | string): string {
    const res = this.toNumber(valor1) + this.toNumber(valor2);
    return `$/ ${res.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  getColorEstado(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'DISPONIBLE':
        return 'success';
      case 'ALQUILADO':
        return 'warning';
      case 'MANTENIMIENTO':
        return 'danger';
      default:
        return 'medium';
    }
  }

  async mostrarError(mensaje: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: mensaje,
      buttons: ['OK'],
    });

    await alert.present();
  }

  doRefresh(event: any) {
    this.cargarReportes().finally(() => {
      event.target.complete();
    });
  }

  // Métodos para obtener iconos según el tipo de reporte
  getIconoReporte(reporteNum: number): string {
    switch (reporteNum) {
      case 1:
        return 'people';
      case 2:
        return 'bicycle';
      case 3:
        return 'pricetag';
      case 4:
        return 'cash';
      case 5:
        return 'warning';
      default:
        return 'stats-chart';
    }
  }

  getTituloReporte(reporteNum: number): string {
    switch (reporteNum) {
      case 1:
        return 'Clientes Múltiples';
      case 2:
        return 'Vehículos Populares';
      case 3:
        return 'Alquileres con Descuentos';
      case 4:
        return 'Total Recaudado';
      case 5:
        return 'Clientes con Multas';
      default:
        return 'Reporte';
    }
  }

  getDescripcionReporte(reporteNum: number): string {
    switch (reporteNum) {
      case 1:
        return 'Clientes que han alquilado más de un vehículo';
      case 2:
        return 'Vehículos con más alquileres y mayor recaudación';
      case 3:
        return 'Alquileres que aplicaron ambos descuentos';
      case 4:
        return 'Total recaudado por ECO-MOVE (neto + depósitos + multas)';
      case 5:
        return 'Clientes que pagaron multa mayor a su depósito';
      default:
        return '';
    }
  }

  // Métodos helper para los reportes
  getClientesFrecuentes(): number {
    return this.reporte1.filter((c) => c.es_frecuente).length;
  }

  getTotalDescuentosReporte3(): number {
    return this.reporte3.reduce(
      (sum, a) =>
        sum +
        (a.descuento_uso_extendido || 0) +
        (a.descuento_cliente_frecuente || 0),
      0
    );
  }

  getPromedioDescuentoReporte3(): number {
    if (this.reporte3.length === 0) return 0;
    return this.getTotalDescuentosReporte3() / this.reporte3.length;
  }

  getTotalMultasExcedentes(): number {
    return this.reporte5.reduce(
      (sum, c) =>
        sum + (c.excedente_pagado || Math.max(0, c.multa_retraso - c.deposito)),
      0
    );
  }

  getPromedioMora(): number {
    if (this.reporte5.length === 0) return 0;
    return (
      this.reporte5.reduce((sum, c) => sum + (c.dias_mora || 0), 0) /
      this.reporte5.length
    );
  }

  getClienteMayorExcedente(): string {
    if (this.reporte5.length === 0) return 'N/A';
    const clienteMax = this.reporte5.reduce((max, c) => {
      const excedenteCurrent =
        c.excedente_pagado || Math.max(0, c.multa_retraso - c.deposito);
      const excedenteMax =
        max.excedente_pagado || Math.max(0, max.multa_retraso - max.deposito);
      return excedenteCurrent > excedenteMax ? c : max;
    });
    return clienteMax?.cliente || 'N/A';
  }
}
