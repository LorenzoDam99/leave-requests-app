import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categorie } from '../interfaces/categorie.interface';

@Injectable({
  providedIn: 'root',
})
export class CategorieService {
  
  private http = inject(HttpClient);

  getCategorie():Observable<Categorie[]>{
    return this.http.get<Categorie[]>('/api/categorie')
  }
  
}
