import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categorie, Marque, Produit, SousCategorie } from '../models/parasoins.models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(`${this.apiUrl}/categories`);
  }

  getCategorieById(id: number): Observable<Categorie> {
    return this.http.get<Categorie>(`${this.apiUrl}/categories/${id}`);
  }

  getSousCategories(): Observable<SousCategorie[]> {
    return this.http.get<SousCategorie[]>(`${this.apiUrl}/categories/sous-categories`);
  }

  getSousCategorieById(id: number): Observable<SousCategorie> {
    return this.http.get<SousCategorie>(`${this.apiUrl}/categories/sous-categories/${id}`);
  }

  getMarques(): Observable<Marque[]> {
    return this.http.get<Marque[]>(`${this.apiUrl}/marques`);
  }

  createCategorie(cat: Partial<Categorie>): Observable<Categorie> {
    return this.http.post<Categorie>(`${this.apiUrl}/admin/categories`, cat);
  }

  updateCategorie(id: number, cat: Partial<Categorie>): Observable<Categorie> {
    return this.http.put<Categorie>(`${this.apiUrl}/admin/categories/${id}`, cat);
  }

  deleteCategorie(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/categories/${id}`);
  }

  getProduits(params?: { categorieId?: number; sousCategorieId?: number; marqueId?: number; search?: string }): Observable<Produit[]> {
    const queryParams: string[] = [];
    if (params?.categorieId) queryParams.push(`categorieId=${params.categorieId}`);
    if (params?.sousCategorieId) queryParams.push(`sousCategorieId=${params.sousCategorieId}`);
    if (params?.marqueId) queryParams.push(`marqueId=${params.marqueId}`);
    if (params?.search) queryParams.push(`search=${encodeURIComponent(params.search)}`);
    const query = queryParams.length ? `?${queryParams.join('&')}` : '';
    return this.http.get<Produit[]>(`${this.apiUrl}/produits${query}`);
  }

  getProduitById(id: number): Observable<Produit> {
    return this.http.get<Produit>(`${this.apiUrl}/produits/${id}`);
  }

  createProduit(payload: any): Observable<Produit> {
    return this.http.post<Produit>(`${this.apiUrl}/admin/produits`, payload);
  }

  updateProduit(id: number, payload: any): Observable<Produit> {
    return this.http.put<Produit>(`${this.apiUrl}/admin/produits/${id}`, payload);
  }

  updateStock(id: number, stock: number): Observable<Produit> {
    return this.http.patch<Produit>(`${this.apiUrl}/admin/produits/${id}/stock`, { stock });
  }

  deleteProduit(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/produits/${id}`);
  }
}