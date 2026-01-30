import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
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
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonNote,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonBadge,
  IonDatetime,
} from '@ionic/angular/standalone';
import {
  AlertController,
  LoadingController,
  NavController,
} from '@ionic/angular';
import { AlquilerService } from '../../services/alquiler.service';
import { Alquiler } from '../../models/alquiler.model';

@Component({
  selector: 'app-devoluciones',
  templateUrl: './devoluciones.page.html',
  styleUrls: ['./devoluciones.page.scss'],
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
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonNote,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonBadge,
    IonDatetime,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class DevolucionesPage implements OnInit {
  alquileresActivos: Alquiler[] | any = [];
  devolucionForm: FormGroup;
  alquilerSeleccionado: Alquiler | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private alquilerService: AlquilerService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private navCtrl: NavController
  ) {
    this.devolucionForm = this.fb.group({
      alquiler_id: ['', Validators.required],
      fecha_real_devolucion: [
        new Date().toISOString().split('T')[0],
        Validators.required,
      ],
    });
  }

  async ngOnInit() {
    await this.cargarAlquileresActivos();
  }

  async cargarAlquileresActivos() {
    this.loading = true;
    try {
      this.alquileresActivos = await this.alquilerService
        .getAlquileresActivos()
        .toPromise();

      // Si hay alquileres activos, seleccionar el primero por defecto
      if (this.alquileresActivos.length > 0) {
        this.devolucionForm.patchValue({
          alquiler_id: this.alquileresActivos[0].id,
        });
        this.alquilerSeleccionado = this.alquileresActivos[0];
      }
    } catch (error) {
      console.error('Error al cargar alquileres activos:', error);
      this.mostrarError('Error al cargar alquileres activos');
    } finally {
      this.loading = false;
    }
  }

  onAlquilerChange() {
    const alquilerId = this.devolucionForm.get('alquiler_id')?.value;
    this.alquilerSeleccionado =
      this.alquileresActivos.find((a: Alquiler) => a.id === alquilerId) || null;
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

  getFechaHoy(): string {
    return new Date().toLocaleDateString('es-ES');
  }

  getFechaMaxima(): string {
    const hoy = new Date();
    hoy.setDate(hoy.getDate() + 30); // Máximo 30 días en el futuro
    return hoy.toISOString().split('T')[0];
  }

  calcularDiasMoraEstimados(): number {
    if (
      !this.alquilerSeleccionado ||
      !this.devolucionForm.get('fecha_real_devolucion')?.value
    ) {
      return 0;
    }

    const fechaTentativa = new Date(
      this.alquilerSeleccionado.fecha_tentativa_devolucion
    );
    const fechaReal = new Date(
      this.devolucionForm.get('fecha_real_devolucion')?.value
    );

    const diferenciaMs = fechaReal.getTime() - fechaTentativa.getTime();
    const dias = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));

    return Math.max(0, dias);
  }

  calcularMultaEstimada(): number {
    const diasMora = this.calcularDiasMoraEstimados();
    if (diasMora <= 0) return 0;

    // Para cálculo estimado en frontend
    // El backend calculará con la tarifa exacta del vehículo
    if (this.alquilerSeleccionado) {
      const tarifaDiaria =
        this.alquilerSeleccionado.importe / this.alquilerSeleccionado.dias;
      const multaPorDia = tarifaDiaria * 0.1;
      return diasMora * multaPorDia;
    }

    return 0;
  }

  getDepositoDevueltoEstimado(): number {
    if (!this.alquilerSeleccionado) return 0;

    const multaEstimada = this.calcularMultaEstimada();
    const deposito = this.alquilerSeleccionado.deposito;

    if (multaEstimada >= deposito) {
      return 0;
    } else {
      return deposito - multaEstimada;
    }
  }

  getDiferenciaPagarEstimada(): number {
    if (!this.alquilerSeleccionado) return 0;

    const multaEstimada = this.calcularMultaEstimada();
    const deposito = this.alquilerSeleccionado.deposito;

    return Math.max(0, multaEstimada - deposito);
  }

  getColorDiasMora(): string {
    const diasMora = this.calcularDiasMoraEstimados();
    if (diasMora === 0) return 'success';
    if (diasMora <= 3) return 'warning';
    return 'danger';
  }

  async procesarDevolucion() {
    if (!this.devolucionForm.valid) {
      this.mostrarError('Complete todos los campos requeridos');
      return;
    }

    if (!this.alquilerSeleccionado) {
      this.mostrarError('Seleccione un alquiler válido');
      return;
    }

    const diasMora = this.calcularDiasMoraEstimados();
    const multaEstimada = this.calcularMultaEstimada();

    let mensajeConfirmacion = `¿Procesar devolución del alquiler?\n\n`;
    mensajeConfirmacion += `Cliente: ${this.alquilerSeleccionado.cliente_nombre}\n`;
    mensajeConfirmacion += `Vehículo: ${this.alquilerSeleccionado.vehiculo_nombre}\n`;
    mensajeConfirmacion += `Fecha devolución: ${this.formatFecha(
      this.devolucionForm.value.fecha_real_devolucion
    )}\n`;

    if (diasMora > 0) {
      mensajeConfirmacion += `\n⚠️ ATENCIÓN: Hay ${diasMora} día(s) de mora\n`;
      mensajeConfirmacion += `Multa estimada: $/ ${multaEstimada}\n`;

      const diferenciaPagar = this.getDiferenciaPagarEstimada();
      if (diferenciaPagar > 0) {
        mensajeConfirmacion += `\n🚨 El cliente deberá pagar adicional: $/ ${diferenciaPagar}`;
      }
    } else {
      mensajeConfirmacion += `\n✅ Devolución a tiempo\n`;
      mensajeConfirmacion += `Depósito a devolver: $/ ${this.alquilerSeleccionado.deposito}`;
    }

    const confirm = await this.alertController.create({
      header: 'Confirmar Devolución',
      message: mensajeConfirmacion,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Procesar',
          handler: async () => {
            await this.ejecutarDevolucion();
          },
        },
      ],
    });

    await confirm.present();
  }

  async ejecutarDevolucion() {
    const loading = await this.loadingController.create({
      message: 'Procesando devolución...',
    });

    await loading.present();

    try {
      // El backend calcula multas, depósitos, etc.
      const result = await this.alquilerService
        .procesarDevolucion(
          this.devolucionForm.value.alquiler_id,
          this.devolucionForm.value.fecha_real_devolucion
        )
        .toPromise();

      if (result.success) {
        const { alquiler, devolucion } = result.data;

        let mensajeExito = `✅ Devolución registrada exitosamente\n\n`;
        mensajeExito += `Código: ${alquiler.codigo_alquiler}\n`;
        mensajeExito += `Días de mora: ${devolucion.dias_mora}\n`;
        mensajeExito += `Multa aplicada: $/ ${devolucion.multa_total}\n`;
        mensajeExito += `Depósito retenido: $/ ${devolucion.deposito_retenido}`;

        if (devolucion.diferencia_pagar > 0) {
          mensajeExito += `\n\n🚨 EL CLIENTE DEBE PAGAR ADICIONAL: $/ ${devolucion.diferencia_pagar}`;
        } else if (devolucion.deposito_retenido < alquiler.deposito) {
          mensajeExito += `\n\n💰 DEPÓSITO A DEVOLVER AL CLIENTE: $/ ${
            alquiler.deposito - devolucion.deposito_retenido
          }`;
        }

        const alert = await this.alertController.create({
          header: 'Devolución Completada',
          message: mensajeExito,
          buttons: [
            {
              text: 'Aceptar',
              handler: () => {
                // Recargar la página para actualizar la lista
                this.cargarAlquileresActivos();
                this.devolucionForm.reset({
                  fecha_real_devolucion: new Date().toISOString().split('T')[0],
                });
                this.alquilerSeleccionado = null;
              },
            },
          ],
        });

        await alert.present();
      } else {
        throw new Error(result.error || 'Error al procesar devolución');
      }
    } catch (error: any) {
      console.error('Error al procesar devolución:', error);
      this.mostrarError(error.message || 'Error al procesar devolución');
    } finally {
      await loading.dismiss();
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
    this.cargarAlquileresActivos().finally(() => {
      event.target.complete();
    });
  }

  // Método auxiliar para mostrar información del alquiler
  getInfoAlquiler(): string {
    if (!this.alquilerSeleccionado) return '';

    return `
      Cliente: ${this.alquilerSeleccionado.cliente_nombre}
      Vehículo: ${this.alquilerSeleccionado.vehiculo_nombre}
      Fecha Inicio: ${this.formatFecha(this.alquilerSeleccionado.fecha_inicio)}
      Fecha Tentativa: ${this.formatFecha(
        this.alquilerSeleccionado.fecha_tentativa_devolucion
      )}
      Días Contratados: ${this.alquilerSeleccionado.dias}
      Depósito: $/ ${this.alquilerSeleccionado.deposito}
    `;
  }
}
