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
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AlertController,
  LoadingController,
  NavController,
} from '@ionic/angular';
import { VehiculoService } from '../../../services/vehiculo.service';

@Component({
  selector: 'app-form-vehiculo',
  templateUrl: './form-vehiculo.page.html',
  styleUrls: ['./form-vehiculo.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
})
export class FormVehiculoPage implements OnInit {
  vehiculoForm: FormGroup;
  isEdit = false;
  vehiculoId?: string;
  loading = false;

  // Opciones para el formulario
  codigosVehiculos = [
    { value: 'V01', label: 'V01 - Scooter Eléctrico' },
    { value: 'V02', label: 'V02 - Bicicleta Eléctrica' },
    { value: 'V03', label: 'V03 - Monopatín Eléctrico' },
    { value: 'V04', label: 'V04 - Moto Eléctrica' },
  ];

  estadosVehiculos = [
    { value: 'DISPONIBLE', label: 'Disponible' },
    { value: 'MANTENIMIENTO', label: 'En Mantenimiento' },
    { value: 'ALQUILADO', label: 'Alquilado (solo lectura)' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private vehiculoService: VehiculoService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private navCtrl: NavController
  ) {
    this.vehiculoForm = this.fb.group({
      id: ['', [Validators.required, Validators.pattern('^V[0-9]{3}$')]],
      codigo: ['', [Validators.required, Validators.pattern('^V0[1-4]$')]],
      nombre: ['', Validators.required],
      tarifa_diaria: ['', [Validators.required, Validators.min(0)]],
      edad_minima: [null, [Validators.min(0), Validators.max(100)]],
      estado: ['DISPONIBLE', Validators.required],
    });
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEdit = true;
      this.vehiculoId = id;
      await this.cargarVehiculo(id);
    }
  }

  async cargarVehiculo(id: string) {
    this.loading = true;
    try {
      const vehiculo = await this.vehiculoService.getVehiculo(id).toPromise();
      if (!vehiculo) {
        throw new Error('Vehículo no encontrado');
      }

      this.vehiculoForm.patchValue({
        id: vehiculo.id,
        codigo: vehiculo.codigo,
        nombre: vehiculo.nombre,
        tarifa_diaria: vehiculo.tarifa_diaria,
        edad_minima: vehiculo.edad_minima,
        estado: vehiculo.estado,
      });

      // Si está alquilado, hacer el formulario de solo lectura
      if (vehiculo.estado === 'ALQUILADO') {
        this.vehiculoForm.disable();
      }
    } catch (error) {
      console.error('Error cargando vehículo:', error);
      this.mostrarError('Error al cargar vehículo');
    } finally {
      this.loading = false;
    }
  }

  async guardarVehiculo() {
    if (this.vehiculoForm.invalid) {
      this.mostrarError('Complete todos los campos correctamente');
      return;
    }

    const loading = await this.loadingController.create({
      message: this.isEdit ? 'Actualizando...' : 'Guardando...',
    });

    await loading.present();

    try {
      const vehiculoData = this.vehiculoForm.value;

      let result;
      if (this.isEdit && this.vehiculoId) {
        result = await this.vehiculoService
          .updateVehiculo(this.vehiculoId, vehiculoData)
          .toPromise();
      } else {
        result = await this.vehiculoService
          .createVehiculo(vehiculoData)
          .toPromise();
      }

      if (result) {
        const mensaje = this.isEdit
          ? 'Vehículo actualizado exitosamente'
          : 'Vehículo creado exitosamente';

        const alert = await this.alertController.create({
          header: 'Éxito',
          message: mensaje,
          buttons: [
            {
              text: 'OK',
              handler: () => {
                this.navCtrl.navigateBack('/vehiculos');
              },
            },
          ],
        });

        await alert.present();
      } else {
        throw new Error(result || 'Error al guardar vehículo');
      }
    } catch (error: any) {
      console.error('Error guardando vehículo:', error);
      this.mostrarError(error.message || 'Error al guardar vehículo');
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

  onCodigoChange() {
    const codigo = this.vehiculoForm.get('codigo')?.value;

    // Auto-completar nombre según código
    if (codigo && !this.isEdit) {
      const tipo = this.codigosVehiculos.find((t) => t.value === codigo);
      if (tipo) {
        const nombreActual = this.vehiculoForm.get('nombre')?.value;
        if (!nombreActual || nombreActual.startsWith(codigo)) {
          this.vehiculoForm.patchValue({
            nombre: tipo.label.split(' - ')[1],
          });
        }
      }
    }
  }
}
