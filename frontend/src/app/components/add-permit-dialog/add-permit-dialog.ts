import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CategorieService } from '../../services/categorie.service';
import { Categorie } from '../../interfaces/categorie.interface';
import { AddPermitPayload } from '../../interfaces/permit.interface';

export function dateRangeValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const inizio = group.get('dataInizio')?.value;
    const fine = group.get('dataFine')?.value;
    if (inizio && fine && new Date(fine) < new Date(inizio)) {
      return { dateRange: true };
    }
    return null;
  };
}

@Component({
  selector: 'app-add-permit-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, ButtonModule, DatePickerModule],
  templateUrl: './add-permit-dialog.html',
  styleUrl: './add-permit-dialog.css',
})
export class AddPermitDialog implements OnInit {
  private ref = inject(DynamicDialogRef);
  private config = inject(DynamicDialogConfig);
  private fb = inject(FormBuilder);
  private categoriaSrv = inject(CategorieService);

  categorie: Categorie[] = [];
  today = new Date(); 

  form = this.fb.group({
    categoriaId: ['', Validators.required],
    dataInizio: [null as Date | null, Validators.required],
    dataFine: [null as Date | null, Validators.required],
    descrizione: ['']
  }, { validators: dateRangeValidator() }); 


  get minDataFine(): Date {
    const val = this.form.get('dataInizio')?.value;
    return val ? new Date(val) : this.today;
  }

  ngOnInit() {
    this.loadCategorie();
  }

  loadCategorie() {
    this.categoriaSrv.getCategorie().subscribe({
      next: (cats) => this.categorie = cats,
      error: () => this.ref.close()
    });
  }

  cancel() {
    this.ref.close();
  }

  onDataInizioChange() {
    const inizio = this.form.get('dataInizio')?.value;
    const fine = this.form.get('dataFine')?.value;
    if (inizio && fine && new Date(fine) < new Date(inizio)) {
      this.form.get('dataFine')?.reset();
    }
  }

  confirm() {
    if (this.form.valid) {
      const payload: AddPermitPayload = {
        categoriaId: this.form.value.categoriaId!,
        dataInizio: new Date(this.form.value.dataInizio!),
        dataFine: new Date(this.form.value.dataFine!),
        dataRichiesta: new Date(),
        ...(this.form.value.descrizione && { motivazione: this.form.value.descrizione })
      };
      this.ref.close(payload);
    } else {
      this.form.markAllAsTouched();  
    }
  }
}
