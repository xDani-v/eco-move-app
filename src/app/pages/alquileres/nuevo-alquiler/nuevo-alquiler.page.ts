import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
  IonList,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonNote,
  IonGrid,
  IonRow,
  IonCol,
  IonAvatar,
  IonBadge,
  IonDatetime,
} from '@ionic/angular/standalone';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  AlertController,
  LoadingController,
  NavController,
} from '@ionic/angular';
import { ClienteService } from '../../../services/cliente.service';
import { VehiculoService } from '../../../services/vehiculo.service';
import { AlquilerService } from '../../../services/alquiler.service';
import { Cliente } from '../../../models/cliente.model';
import { Vehiculo } from '../../../models/vehiculo.model';

@Component({
  selector: 'app-nuevo-alquiler',
  templateUrl: './nuevo-alquiler.page.html',
  styleUrls: ['./nuevo-alquiler.page.scss'],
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
    IonList,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonNote,
    IonGrid,
    IonRow,
    IonCol,
    IonAvatar,
    IonBadge,
    IonDatetime,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class NuevoAlquilerPage implements OnInit {
  alquilerForm: FormGroup;
  clientes: Cliente[] | any = [];
  vehiculos: Vehiculo[] | any = [];
  vehiculosFiltrados: Vehiculo[] = [];
  clienteSeleccionado: Cliente | null = null;
  vehiculoSeleccionado: Vehiculo | null = null;
  costoCalculado: any = null;
  loadingClientes = false;
  loadingVehiculos = false;
  minDate: string;

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService,
    private vehiculoService: VehiculoService,
    private alquilerService: AlquilerService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private navCtrl: NavController
  ) {
    // Fecha mínima para el formulario (hoy)
    const hoy = new Date();
    this.minDate = hoy.toISOString().split('T')[0];

    // Fecha por defecto para la fecha tentativa (2 días después)
    const fechaTentativa = new Date();
    fechaTentativa.setDate(hoy.getDate() + 2);
    const fechaTentativaStr = fechaTentativa.toISOString().split('T')[0];

    this.alquilerForm = this.fb.group({
      cliente_id: ['', Validators.required],
      vehiculo_id: ['', Validators.required],
      fecha_inicio: [hoy.toISOString().split('T')[0], Validators.required],
      fecha_tentativa_devolucion: [fechaTentativaStr, Validators.required],
    });
  }

  async ngOnInit() {
    await Promise.all([
      this.cargarClientes(),
      this.cargarVehiculosDisponibles(),
    ]);
  }

  async cargarClientes() {
    this.loadingClientes = true;
    try {
      this.clientes = await this.clienteService.getClientes().toPromise();
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      this.mostrarError('Error al cargar clientes');
    } finally {
      this.loadingClientes = false;
    }
  }

  async cargarVehiculosDisponibles() {
    this.loadingVehiculos = true;
    try {
      this.vehiculos = await this.vehiculoService
        .getVehiculos(true)
        .toPromise();
      this.vehiculosFiltrados = [...this.vehiculos];
    } catch (error) {
      console.error('Error al cargar vehículos:', error);
      this.mostrarError('Error al cargar vehículos');
    } finally {
      this.loadingVehiculos = false;
    }
  }

  onClienteChange() {
    const clienteId = this.alquilerForm.get('cliente_id')?.value;
    this.clienteSeleccionado =
      this.clientes.find((c: any) => c.id === clienteId) || null;

    // Filtrar vehículos según edad del cliente
    if (this.clienteSeleccionado) {
      this.filtrarVehiculosPorCliente();
    }

    // Calcular costo si ya tenemos todos los datos
    this.calcularCostoSiCompleto();
  }

  onVehiculoChange() {
    const vehiculoId = this.alquilerForm.get('vehiculo_id')?.value;
    this.vehiculoSeleccionado =
      this.vehiculos.find((v: any) => v.id === vehiculoId) || null;

    // Calcular costo si ya tenemos todos los datos
    this.calcularCostoSiCompleto();
  }

  onFechaChange() {
    // Calcular costo si ya tenemos todos los datos
    this.calcularCostoSiCompleto();
  }

  filtrarVehiculosPorCliente() {
    if (!this.clienteSeleccionado) {
      this.vehiculosFiltrados = [...this.vehiculos];
      return;
    }

    const edadCliente = this.clienteSeleccionado.edad || 0;

    this.vehiculosFiltrados = this.vehiculos.filter((vehiculo: any) => {
      // Verificar edad mínima
      if (vehiculo.edad_minima !== null && edadCliente < vehiculo.edad_minima) {
        return false;
      }
      return true;
    });

    // Si el vehículo seleccionado no está disponible para este cliente, limpiar selección
    const vehiculoActualId = this.alquilerForm.get('vehiculo_id')?.value;
    if (
      vehiculoActualId &&
      !this.vehiculosFiltrados.find((v) => v.id === vehiculoActualId)
    ) {
      this.alquilerForm.patchValue({ vehiculo_id: '' });
      this.vehiculoSeleccionado = null;
      this.costoCalculado = null;
    }
  }

  calcularCostoSiCompleto() {
    if (
      !this.alquilerForm.valid ||
      !this.clienteSeleccionado ||
      !this.vehiculoSeleccionado
    ) {
      return;
    }

    const fechaInicio = this.alquilerForm.get('fecha_inicio')?.value;
    const fechaTentativa = this.alquilerForm.get(
      'fecha_tentativa_devolucion'
    )?.value;

    if (!fechaInicio || !fechaTentativa) {
      return;
    }

    // Calcular días
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaTentativa);
    const dias = Math.ceil(
      (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (dias <= 0) {
      this.mostrarError(
        'La fecha de devolución debe ser posterior a la fecha de inicio'
      );
      return;
    }

    // Calcular costo estimado (el cálculo real lo hará el backend)
    const importe = dias * this.vehiculoSeleccionado.tarifa_diaria;

    // Descuento por uso extendido
    let descuentoUsoExtendido = 0;
    if (dias > 5) {
      descuentoUsoExtendido = importe * 0.15;
    }

    // Descuento por cliente frecuente
    let descuentoClienteFrecuente = 0;
    if (this.clienteSeleccionado.es_frecuente) {
      descuentoClienteFrecuente = (importe - descuentoUsoExtendido) * 0.1;
    }

    // Depósito
    const deposito = importe * 0.12;

    // Total a pagar
    const totalPagar =
      importe - descuentoUsoExtendido - descuentoClienteFrecuente + deposito;

    this.costoCalculado = {
      dias,
      importe: parseFloat(importe.toFixed(2)),
      descuentoUsoExtendido: parseFloat(descuentoUsoExtendido.toFixed(2)),
      descuentoClienteFrecuente: parseFloat(
        descuentoClienteFrecuente.toFixed(2)
      ),
      deposito: parseFloat(deposito.toFixed(2)),
      totalPagar: parseFloat(totalPagar.toFixed(2)),
    };
  }

  validarFormulario(): string | null {
    if (!this.alquilerForm.valid) {
      return 'Complete todos los campos requeridos';
    }

    if (!this.clienteSeleccionado) {
      return 'Seleccione un cliente válido';
    }

    if (!this.vehiculoSeleccionado) {
      return 'Seleccione un vehículo válido';
    }

    // Validar edad del cliente
    const edadCliente = this.clienteSeleccionado.edad || 0;
    if (
      this.vehiculoSeleccionado.edad_minima !== null &&
      edadCliente < this.vehiculoSeleccionado.edad_minima
    ) {
      return `El cliente debe tener al menos ${this.vehiculoSeleccionado.edad_minima} años para alquilar este vehículo`;
    }

    // Validar fechas
    const fechaInicio = new Date(this.alquilerForm.get('fecha_inicio')?.value);
    const fechaTentativa = new Date(
      this.alquilerForm.get('fecha_tentativa_devolucion')?.value
    );

    if (fechaTentativa <= fechaInicio) {
      return 'La fecha de devolución debe ser posterior a la fecha de inicio';
    }

    const dias = Math.ceil(
      (fechaTentativa.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (dias < 1) {
      return 'El alquiler debe ser por al menos 1 día';
    }

    return null;
  }

  async crearAlquiler() {
    const errorValidacion = this.validarFormulario();
    if (errorValidacion) {
      this.mostrarError(errorValidacion);
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Creando alquiler...',
      duration: 30000, // 30 segundos máximo
    });

    await loading.present();

    try {
      // El backend se encarga de TODA la lógica de cálculo
      const result = await this.alquilerService
        .crearAlquiler(this.alquilerForm.value)
        .toPromise();

      if (result.success) {
        const alquilerCreado = result.data;

        const mensajeExito = `
          ✅ Alquiler creado exitosamente

          📋 Detalles:
          Cliente: ${this.clienteSeleccionado?.nombre_completo}
          Vehículo: ${this.vehiculoSeleccionado?.nombre}
          Período: ${alquilerCreado.dias} días
          Fecha inicio: ${this.formatFecha(alquilerCreado.fecha_inicio)}
          Fecha devolución: ${this.formatFecha(
            alquilerCreado.fecha_tentativa_devolucion
          )}

          💰 Total a pagar: $/ ${alquilerCreado.total_pagar}
          (Incluye depósito de $/ ${alquilerCreado.deposito})

          📱 Código de alquiler: ${alquilerCreado.codigo_alquiler}
        `;

        const alert = await this.alertController.create({
          header: 'Alquiler Creado',
          message: mensajeExito,
          buttons: [
            {
              text: 'Ver Alquiler',
              handler: () => {
                this.navCtrl.navigateBack('/alquileres');
              },
            },
            {
              text: 'Nuevo Alquiler',
              handler: () => {
                this.resetFormulario();
              },
            },
          ],
        });

        await alert.present();
      } else {
        throw new Error(result.error || 'Error al crear alquiler');
      }
    } catch (error: any) {
      console.error('Error al crear alquiler:', error);
      this.mostrarError(error.message || 'Error al crear alquiler');
    } finally {
      await loading.dismiss();
    }
  }

  resetFormulario() {
    // Mantener las fechas por defecto
    const hoy = new Date();
    const fechaTentativa = new Date();
    fechaTentativa.setDate(hoy.getDate() + 2);

    this.alquilerForm.reset({
      fecha_inicio: hoy.toISOString().split('T')[0],
      fecha_tentativa_devolucion: fechaTentativa.toISOString().split('T')[0],
    });

    this.clienteSeleccionado = null;
    this.vehiculoSeleccionado = null;
    this.costoCalculado = null;
    this.vehiculosFiltrados = [...this.vehiculos];
  }

  formatFecha(fecha: string | Date): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  async mostrarError(mensaje: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: mensaje,
      buttons: ['OK'],
    });

    await alert.present();
  }

  calcularDias(): number {
    const fechaInicio = this.alquilerForm.get('fecha_inicio')?.value;
    const fechaTentativa = this.alquilerForm.get(
      'fecha_tentativa_devolucion'
    )?.value;

    if (!fechaInicio || !fechaTentativa) {
      return 0;
    }

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaTentativa);
    const dias = Math.ceil(
      (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    return Math.max(0, dias);
  }

  getVehiculosDisponiblesCount(): number {
    return this.vehiculosFiltrados.length;
  }

  getIconoVehiculo(codigo: string): string {
    switch (codigo) {
      case 'V01':
        return 'bicycle'; // Scooter
      case 'V02':
        return 'bicycle-outline'; // Bicicleta
      case 'V03':
        return 'game-controller-outline'; // Monopatín
      case 'V04':
        return 'bicycle'; // Moto
      default:
        return 'car-outline';
    }
  }
}
