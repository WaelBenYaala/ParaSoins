import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Avis, Produit } from '../models/parasoins.models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AvisFavoriService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAvis(produitId: number): Observable<Avis[]> {
    return this.http.get<Avis[]>(`${this.apiUrl}/produits/${produitId}/avis`);
  }

  ajouterAvis(produitId: number, note: number, commentaire: string): Observable<Avis> {
    return this.http.post<Avis>(`${this.apiUrl}/avis`, { produitId, note, commentaire });
  }

  getFavoris(): Observable<Produit[]> {
    return this.http.get<Produit[]>(`${this.apiUrl}/favoris`);
  }

  toggleFavori(produitId: number): Observable<{ isFavorite: boolean; message: string }> {
    return this.http.post<{ isFavorite: boolean; message: string }>(`${this.apiUrl}/favoris/${produitId}`, {});
  }
}