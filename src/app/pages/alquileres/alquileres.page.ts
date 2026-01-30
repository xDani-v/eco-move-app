import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonList,
  IonItem,
  IonAvatar,
  IonBadge,
  IonNote,
} from '@ionic/angular/standalone';
import { AlertController, LoadingController } from '@ionic/angular';
import { AlquilerService } from '../../services/alquiler.service';
import { Alquiler } from '../../models/alquiler.model';

@Component({
  selector: 'app-alquileres',
  templateUrl: './alquileres.page.html',
  styleUrls: ['./alquileres.page.scss'],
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
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonList,
    IonItem,
    IonAvatar,
    IonBadge,
    IonNote,
    CommonModule,
    FormsModule,
    RouterLink,
  ],
})
export class AlquileresPage implements OnInit {
  alquileres: Alquiler[] | any = [];
  alquileresFiltrados: Alquiler[] = [];
  searchTerm = '';
  filtroEstado = 'todos'; // 'todos', 'activo', 'devuelto'
  loading = false;

  constructor(
    private alquilerService: AlquilerService,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {}

  async ngOnInit() {
    await this.cargarAlquileres();
  }

  async cargarAlquileres() {
    this.loading = true;
    try {
      this.alquileres = await this.alquilerService.getAlquileres().toPromise();
      this.aplicarFiltros();
    } catch (error) {
      console.error('Error al cargar alquileres:', error);
      this.mostrarError('Error al cargar alquileres');
    } finally {
      this.loading = false;
    }
  }

  filtrarAlquileres(event: any) {
    this.searchTerm = event.target.value.toLowerCase();
    this.aplicarFiltros();
  }

  cambiarFiltroEstado(event: any) {
    this.filtroEstado = event.detail.value;
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let resultados = [...this.alquileres];

    // Filtrar por estado
    if (this.filtroEstado !== 'todos') {
      const estadoFiltro =
        this.filtroEstado === 'activo' ? 'ACTIVO' : 'DEVUELTO';
      resultados = resultados.filter((a) => a.estado === estadoFiltro);
    }

    // Filtrar por búsqueda
    if (this.searchTerm) {
      resultados = resultados.filter(
        (alquiler) =>
          alquiler.cliente_nombre?.toLowerCase().includes(this.searchTerm) ||
          alquiler.vehiculo_nombre?.toLowerCase().includes(this.searchTerm) ||
          alquiler.codigo_alquiler?.toLowerCase().includes(this.searchTerm)
      );
    }

    // Ordenar por fecha más reciente
    resultados.sort((a, b) => {
      return (
        new Date(b.fecha_inicio).getTime() - new Date(a.fecha_inicio).getTime()
      );
    });

    this.alquileresFiltrados = resultados;
  }

  getColorEstado(estado: string): string {
    switch (estado) {
      case 'ACTIVO':
        return 'warning';
      case 'DEVUELTO':
        return 'success';
      case 'CANCELADO':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getTextoEstado(estado: string): string {
    switch (estado) {
      case 'ACTIVO':
        return 'Activo';
      case 'DEVUELTO':
        return 'Devuelto';
      case 'CANCELADO':
        return 'Cancelado';
      default:
        return estado;
    }
  }

  formatFecha(fecha: string | Date | null): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES');
  }

  calcularDiasRestantes(fechaTentativa: string | Date): number {
    const hoy = new Date();
    const fecha = new Date(fechaTentativa);
    const diferenciaMs = fecha.getTime() - hoy.getTime();
    return Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));
  }

  async mostrarDetalleAlquiler(alquiler: Alquiler) {
    let mensaje = `
      <strong>Cliente:</strong> ${alquiler.cliente_nombre}<br>
      <strong>Vehículo:</strong> ${alquiler.vehiculo_nombre}<br>
      <strong>Fecha Inicio:</strong> ${this.formatFecha(
        alquiler.fecha_inicio
      )}<br>
      <strong>Fecha Tentativa:</strong> ${this.formatFecha(
        alquiler.fecha_tentativa_devolucion
      )}<br>
      <strong>Estado:</strong> ${this.getTextoEstado(alquiler.estado)}<br><br>

      <strong>Detalles del Pago:</strong><br>
      Días: ${alquiler.dias}<br>
      Importe: $/ ${alquiler.importe.toFixed(2)}<br>
      Desc. Uso Extendido: $/ ${alquiler.descuento_uso_extendido.toFixed(2)}<br>
      Desc. Cliente Frecuente: $/ ${alquiler.descuento_cliente_frecuente.toFixed(
        2
      )}<br>
      Depósito: $/ ${alquiler.deposito.toFixed(2)}<br>
      <strong>Total Pagado: $/ ${alquiler.total_pagar.toFixed(2)}</strong>
    `;

    if (alquiler.estado === 'DEVUELTO' && alquiler.fecha_real_devolucion) {
      mensaje += `<br><br><strong>Devolución:</strong><br>
        Fecha Real: ${this.formatFecha(alquiler.fecha_real_devolucion)}<br>
        Multa por Retraso: $/ ${
          alquiler.multa_retraso?.toFixed(2) || '0.00'
        }<br>
        Depósito Devuelto: $/ ${
          alquiler.deposito_devuelto?.toFixed(2) || '0.00'
        }
      `;
    }

    const alert = await this.alertController.create({
      header: `Alquiler ${alquiler.codigo_alquiler}`,
      message: mensaje,
      buttons: ['Cerrar'],
    });

    await alert.present();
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
    this.cargarAlquileres().finally(() => {
      event.target.complete();
    });
  }
}
