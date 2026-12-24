import { Component, inject, OnInit, signal } from '@angular/core';
import { AddPermitPayload, Permit } from '../../interfaces/permit.interface';
import { AuthService } from '../../services/auth.service';
import { PermitService } from '../../services/permit.service';
import { Carddashboard } from '../../components/carddashboard/carddashboard';
import { filter, switchMap, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { AddPermitDialog } from '../../components/add-permit-dialog/add-permit-dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [Carddashboard, ButtonModule, CommonModule, ToastModule],
  providers: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  authSrv = inject(AuthService);
  permitSrv = inject(PermitService);
  messageService = inject(MessageService);

  permits = signal<Permit[]>([]);
  role = signal<string>('');

  constructor(private router: Router, private dialogService: DialogService) {}

  ngOnInit() {
    this.authSrv.currentUser$
      .pipe(
        filter((u): u is any => !!u),
        take(1)
      )
      .subscribe(user => {
        this.role.set(user.role);
        this.loadPermits();
      });
  }

  loadPermits() {
    this.permitSrv.getMyPermits().subscribe(data => {
      const order: Record<string, number> = { 'in attesa': 0, 'da valutare': 0, 'approvato': 1, 'rifiutato': 2 };
      const sorted = [...data].sort((a, b) =>
        (order[(a.stato ?? '').toLowerCase()] ?? 3) - (order[(b.stato ?? '').toLowerCase()] ?? 3)
      );
      this.permits.set(sorted);
    });
  }

  onPermitUpdated(event: { id: string; dataInizio?: Date; dataFine?: Date }) {
    this.permits.update(permits =>
      permits.map(p =>
        p.id === event.id
          ? { ...p, dataInizio: event.dataInizio, dataFine: event.dataFine }
          : p
      )
    );
  }

  onPermitDeleted(id: string) {
    this.permits.update(permits => permits.filter(p => p.id !== id));
  }

  onPermitApproved(id: string) {
    this.permitSrv.approvePermit(id).subscribe({
      next: updatedPermit => {
        this.permits.update(permits =>
          permits.map(p => p.id === id ? updatedPermit : p)
        );
        this.messageService.add({ severity: 'success', summary: 'Approvata', detail: 'Richiesta approvata con successo' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Errore', detail: 'Impossibile approvare la richiesta' })
    });
  }

  onPermitRejected(id: string) {
    this.permitSrv.rejectPermit(id).subscribe({
      next: updatedPermit => {
        this.permits.update(permits =>
          permits.map(p => p.id === id ? updatedPermit : p)
        );
        this.messageService.add({ severity: 'warn', summary: 'Rifiutata', detail: 'Richiesta rifiutata' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Errore', detail: 'Impossibile rifiutare la richiesta' })
    });
  }

  openAddPermitDialog() {
    if (this.role() !== 'Dipendente') return;

    const ref = this.dialogService.open(AddPermitDialog, {
      header: 'Nuova Richiesta di Permesso',
      width: '50vw',
      contentStyle: { 'max-height': '90vh', overflow: 'auto' },
    });

    ref?.onClose.subscribe((result: AddPermitPayload | undefined) => {
      if (!result) return;

      this.permitSrv.addPermit(result).pipe(
        switchMap(() => this.permitSrv.getMyPermits())
      ).subscribe({
        next: data => {
          this.permits.set(data);
          this.messageService.add({ severity: 'success', summary: 'Inviata', detail: 'Richiesta inviata con successo' });
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Errore', detail: 'Impossibile inviare la richiesta' })
      });
    });
  }
}
