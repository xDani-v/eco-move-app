import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormVehiculoPage } from './form-vehiculo.page';

describe('FormVehiculoPage', () => {
  let component: FormVehiculoPage;
  let fixture: ComponentFixture<FormVehiculoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FormVehiculoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
