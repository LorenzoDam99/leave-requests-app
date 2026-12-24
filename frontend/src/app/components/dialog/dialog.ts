import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Permit } from '../../interfaces/permit.interface';
import { dateRangeValidator } from '../add-permit-dialog/add-permit-dialog';

type DialogAction = 'modifica' | 'delete';

@Component({
  selector: 'app-dialog',
  imports: [ButtonModule, ReactiveFormsModule, CommonModule, DatePickerModule],
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
})
export class Dialog {
  private ref = inject(DynamicDialogRef);
  private cfg = inject(DynamicDialogConfig);
  private fb = inject(FormBuilder);

  permit: Permit = this.cfg.data?.permesso;
  action: DialogAction = this.cfg.data?.action;

  isEdit = computed(() => this.action === 'modifica');
  isDelete = computed(() => this.action === 'delete');

  today = new Date();

  form = this.fb.group(
    {
      dataInizio: [this.toDate(this.permit?.dataInizio), Validators.required],
      dataFine: [this.toDate(this.permit?.dataFine), Validators.required],
    },
    { validators: dateRangeValidator() }
  );

  get minDataFine(): Date {
    const val = this.form.get('dataInizio')?.value;
    return val ? new Date(val) : this.today;
  }

  private toDate(v: any): Date | null {
    if (!v) return null;
    const d = v instanceof Date ? v : new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  onDataInizioChange() {
    const inizio = this.form.get('dataInizio')?.value;
    const fine = this.form.get('dataFine')?.value;
    if (inizio && fine && new Date(fine) < new Date(inizio)) {
      this.form.get('dataFine')?.reset();
    }
  }

  cancel() {
    this.ref.close(null);
  }

  confirmEdit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { dataInizio, dataFine } = this.form.getRawValue();
    this.ref.close({ action: 'modifica', id: this.permit.id, dataInizio, dataFine });
  }

  confirmDelete() {
    this.ref.close({ action: 'delete', id: this.permit.id });
  }
}
