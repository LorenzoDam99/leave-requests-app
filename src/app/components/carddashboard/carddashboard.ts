import { Component, inject, input, output } from '@angular/core';
import { AccordionModule } from 'primeng/accordion';
import { DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogModule, DialogService } from 'primeng/dynamicdialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PermitService } from '../../services/permit.service';
import { Permit } from '../../interfaces/permit.interface';
import { Dialog } from '../dialog/dialog';
import { User } from '../../interfaces/user.entity';

@Component({
  selector: 'app-carddashboard',
  standalone: true,
  imports: [AccordionModule, DatePipe, ButtonModule, DynamicDialogModule, ToastModule],
  providers: [],
  templateUrl: './carddashboard.html',
  styleUrl: './carddashboard.css',
})
export class Carddashboard {
  permits = input<Permit[]>([]);
  role = input<string>('');

  onPermitUpdated = output<{ id: string; dataInizio?: Date; dataFine?: Date }>();
  onPermitDeleted = output<string>();
  onPermitApproved = output<string>();
  onPermitRejected = output<string>();

  private dialogService = inject(DialogService);
  private permitSrv = inject(PermitService);
  private messageService = inject(MessageService);

  openDialog(p: Permit, action: 'modifica' | 'delete') {
    const ref = this.dialogService.open(Dialog, {
      data: { permesso: p, action },
      header: action === 'modifica' ? 'Modifica date permesso' : 'Conferma eliminazione',
      width: '40vw',
    });

    ref?.onClose.subscribe(result => {
      if (!result) return;

      if (result.action === 'modifica') {
        this.permitSrv.updatePermit(result.id, {
          dataInizio: result.dataInizio,
          dataFine: result.dataFine,
        }).subscribe({
          next: () => {
            this.onPermitUpdated.emit({
              id: result.id,
              dataInizio: result.dataInizio,
              dataFine: result.dataFine,
            });
            this.messageService.add({ severity: 'success', summary: 'Modificato', detail: 'Date aggiornate con successo' });
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Errore', detail: 'Impossibile aggiornare le date' });
          },
        });
      }

      if (result.action === 'delete') {
        this.permitSrv.deletePermit(result.id).subscribe({
          next: () => {
            this.onPermitDeleted.emit(result.id);
            this.messageService.add({ severity: 'success', summary: 'Eliminato', detail: 'Richiesta cancellata con successo' });
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Errore', detail: 'Impossibile cancellare la richiesta' });
          },
        });
      }
    });
  }

  onApprove(p: Permit) {
    this.onPermitApproved.emit(p.id);
  }

  onReject(p: Permit) {
    this.onPermitRejected.emit(p.id);
  }

  isUserObj(val: any): val is User {
    return val !== null && typeof val === 'object' && 'fullName' in val;
  }

  isCategorieObj(val: any): val is { id: string; descrizione: string } {
    return val !== null && typeof val === 'object' && 'descrizione' in val;
  }

  normalizeStato(stato: string | undefined): 'In attesa' | 'approvato' | 'rifiutato' {
    const s = (stato ?? '').toLowerCase().trim();
    if (s === 'approvato') return 'approvato';
    if (s === 'rifiutato') return 'rifiutato';
    return 'In attesa';
  }
}
