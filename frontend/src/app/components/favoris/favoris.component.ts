import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Produit } from '../../models/parasoins.models';
import { AvisFavoriService } from '../../services/avis-favori.service';
import { PanierService } from '../../services/panier.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-favoris',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  template: `
    <app-header></app-header>

    <main class="container" style="padding: 45px 20px;">
      <h2 style="font-family: 'Montserrat', sans-serif; font-size: 28px; color: #1e272e; margin-bottom: 25px;">
        ❤️ Mes Produits Favoris ({{ favoris.length }})
      </h2>

      <div *ngIf="notification" style="background: #dcfce7; color: #166534; padding: 12px 18px; border-radius: 12px; margin-bottom: 20px; font-weight: 600;">
        ✅ {{ notification }}
      </div>

      <div *ngIf="favoris.length === 0" style="background: white; padding: 45px; border-radius: 20px; text-align: center; color: #64748b;">
        <p style="font-size: 16px; margin-bottom: 16px;">Vous n'avez pas encore de produits favoris.</p>
        <a routerLink="/" style="display: inline-block; background: #27ae60; color: white; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 700;">
          Découvrir le catalogue
        </a>
      </div>

      <div class="product-grid" *ngIf="favoris.length > 0">
        <div class="product-card" *ngFor="let p of favoris">
          <a [routerLink]="['/produit', p.id]" style="text-decoration: none; color: inherit; display: block;">
            <div style="height: 190px; display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
              <img [src]="'assets/img/' + p.image" [alt]="p.nom" style="max-height: 100%; max-width: 100%; object-fit: contain;">
            </div>
            <span style="font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">
              {{ p.marque?.nom || 'ParaSoins' }}
            </span>
            <h3 style="font-size: 15px; margin: 8px 0; height: 42px; overflow: hidden; color: #1e272e; font-weight: 600;">
              {{ p.nom }}
            </h3>
          </a>

          <div class="price-tag">{{ p.prix | number:'1.3-3' }} DT</div>

          <div style="display: flex; gap: 8px;">
            <button *ngIf="p.stock > 0" (click)="ajouterPanier(p)" class="add-to-cart-small" style="flex: 1;">
              🛒 Panier
            </button>
            <button (click)="retirer(p.id)" style="background: #fee2e2; color: #dc2626; border: none; padding: 12px 14px; border-radius: 12px; cursor: pointer; font-weight: 700;">
              🗑️
            </button>
          </div>
        </div>
      </div>
    </main>
  `
})
export class FavorisComponent implements OnInit {
  favoris: Produit[] = [];
  notification = '';

  constructor(
    private avisFavoriService: AvisFavoriService,
    private panierService: PanierService
  ) {}

  ngOnInit(): void {
    this.avisFavoriService.getFavoris().subscribe(data => (this.favoris = data));
  }

  ajouterPanier(p: Produit): void {
    const res = this.panierService.ajouterAuPanier(p, 1);
    this.notification = res.message;
    setTimeout(() => (this.notification = ''), 2500);
  }

  retirer(produitId: number): void {
    this.avisFavoriService.toggleFavori(produitId).subscribe(() => {
      this.favoris = this.favoris.filter(f => f.id !== produitId);
    });
  }
}