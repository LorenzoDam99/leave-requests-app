import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddPermitPayload, AggregatoItem, Permit } from '../interfaces/permit.interface';

@Injectable({ providedIn: 'root' })
export class PermitService {
  private http = inject(HttpClient);

  getMyPermits(): Observable<Permit[]> {
    return this.http.get<Permit[]>('/api/richieste');
  }

  getPermitsToApprove(): Observable<Permit[]> {
    return this.http.get<Permit[]>('/api/richieste/da-approvare');
  }

  getPermitById(id: string): Observable<Permit> {
    return this.http.get<Permit>(`/api/richieste/${id}`);
  }

  addPermit(payload: AddPermitPayload): Observable<Permit> {
    return this.http.post<Permit>('/api/richieste', payload);
  }

  updatePermit(id: string, payload: { dataInizio?: Date; dataFine?: Date }): Observable<Permit> {
    return this.http.put<Permit>(`/api/richieste/${id}`, payload);
  }

  approvePermit(id: string): Observable<Permit> {
    return this.http.put<Permit>(`/api/richieste/${id}/approva`, {});
  }

  rejectPermit(id: string): Observable<Permit> {
    return this.http.put<Permit>(`/api/richieste/${id}/rifiuta`, {});
  }

  deletePermit(id: string): Observable<void> {
    return this.http.delete<void>(`/api/richieste/${id}`);
  }

  getAggregato(params?: { mese?: number; anno?: number; dipendente?: string }): Observable<AggregatoItem[]> {
    let httpParams = new HttpParams();
    if (params?.mese != null) httpParams = httpParams.set('mese', params.mese);
    if (params?.anno != null) httpParams = httpParams.set('anno', params.anno);
    if (params?.dipendente) httpParams = httpParams.set('dipendente', params.dipendente);
    return this.http.get<AggregatoItem[]>('/api/richieste/aggregato', { params: httpParams });
  }
}
