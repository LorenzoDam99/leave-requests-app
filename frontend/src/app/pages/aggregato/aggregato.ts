import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { PermitService } from '../../services/permit.service';
import { AggregatoItem, RichiestaAggregata } from '../../interfaces/permit.interface';

@Component({
  selector: 'app-aggregato',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, TableModule, ButtonModule, SelectModule, TooltipModule],
  templateUrl: './aggregato.html',
  styleUrl: './aggregato.css',
})
export class Aggregato implements OnInit {
  private permitSrv = inject(PermitService);

  data = signal<AggregatoItem[]>([]);
  loading = signal(false);
  expandedRows: { [key: string]: boolean } = {};

  meseSelezionato: number | null = null;
  annoSelezionato: number | null = null;

  mesi = [
    { label: 'Tutti i mesi', value: null },
    { label: 'Gennaio',   value: 1  },
    { label: 'Febbraio',  value: 2  },
    { label: 'Marzo',     value: 3  },
    { label: 'Aprile',    value: 4  },
    { label: 'Maggio',    value: 5  },
    { label: 'Giugno',    value: 6  },
    { label: 'Luglio',    value: 7  },
    { label: 'Agosto',    value: 8  },
    { label: 'Settembre', value: 9  },
    { label: 'Ottobre',   value: 10 },
    { label: 'Novembre',  value: 11 },
    { label: 'Dicembre',  value: 12 },
  ];

  anni: { label: string; value: number | null }[] = [];

  ngOnInit() {
    const currentYear = new Date().getFullYear();
    this.anni = [
      { label: 'Tutti gli anni', value: null },
      ...[-1, 0, 1].map(offset => ({
        label: String(currentYear + offset),
        value: currentYear + offset,
      })),
    ];
    this.annoSelezionato = currentYear;
    this.load();
  }

  load() {
    this.loading.set(true);
    const params: { mese?: number; anno?: number } = {};
    if (this.meseSelezionato != null) params.mese = this.meseSelezionato;
    if (this.annoSelezionato != null) params.anno = this.annoSelezionato;

    this.permitSrv.getAggregato(params).subscribe({
      next: data => { this.data.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  reset() {
    this.meseSelezionato = null;
    this.annoSelezionato = null;
    this.load();
  }

  getMeseLabel(): string {
    return this.mesi.find(m => m.value === this.meseSelezionato)?.label ?? '';
  }

  toggleExpansion(item: AggregatoItem) {
    if (this.expandedRows[item.utenteId]) {
      const rows = { ...this.expandedRows };
      delete rows[item.utenteId];
      this.expandedRows = rows;
    } else {
      this.expandedRows = { ...this.expandedRows, [item.utenteId]: true };
    }
  }

  countByStato(richieste: RichiestaAggregata[], stato: 'approvato' | 'In attesa' | 'rifiutato'): number {
    return richieste.filter(r => this.normalizeStato(r.stato) === stato).length;
  }

  normalizeStato(stato: string): 'approvato' | 'rifiutato' | 'In attesa' {
    const s = stato.toLowerCase().trim();
    if (s === 'approvato') return 'approvato';
    if (s === 'rifiutato') return 'rifiutato';
    return 'In attesa';
  }

  totaleApprovati(): number {
    return this.data().reduce((sum, i) => sum + i.totaleGiorniApprovati, 0);
  }

  totaleInAttesa(): number {
    return this.data().reduce((sum, i) => sum + i.totaleGiorniInAttesa, 0);
  }

  totaleRifiutati(): number {
    return this.data().reduce((sum, i) => sum + i.totaleGiorniRifiutati, 0);
  }
}
