import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Produit } from '../../models/parasoins.models';
import { CatalogueService } from '../../services/catalogue.service';
import { PanierService } from '../../services/panier.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  template: `
    <app-header></app-header>

    <main class="container" style="padding: 40px 20px 55px;">
      <div style="text-align: center; margin-bottom: 40px;">
        <span style="color: #27ae60; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">
          {{ searchQuery ? 'Résultats de recherche' : 'Sélection Experte Parapharmacie' }}
        </span>
        <h2 style="font-family: 'Montserrat', sans-serif; font-size: 32px; color: #1e272e; margin: 10px 0;">
          {{ searchQuery ? '🔍 « ' + searchQuery + ' » (' + produits.length + ')' : '✨ Nos Produits & Nouveautés ✨' }}
        </h2>
        <div style="width: 60px; height: 3px; background: #27ae60; margin: 0 auto;"></div>

        <div *ngIf="!searchQuery" class="shipping-banner">
          <span>🚚 <strong>Livraison gratuite</strong> dès 100.000 DT <span class="muted">(sinon 7.000 DT)</span></span>
          <span class="sep">•</span>
          <span>💳 Paiement à la livraison ou par carte</span>
        </div>

        <button *ngIf="searchQuery" (click)="effacerRecherche()"
                style="margin-top: 16px; background: #f1f5f9; color: #1e272e; border: none; padding: 8px 18px; border-radius: 20px; cursor: pointer; font-weight: 600; font-size: 13px;">
          ✕ Afficher tous les produits
        </button>
      </div>

      <div *ngIf="notification" style="background: #dcfce7; color: #166534; padding: 12px 20px; border-radius: 12px; margin-bottom: 25px; text-align: center; font-weight: 600;">
        ✅ {{ notification }}
      </div>

      <div *ngIf="produits.length === 0" style="text-align: center; padding: 50px 20px; background: white; border-radius: 20px; color: #64748b;">
        <p style="font-size: 18px; margin-bottom: 10px;">Aucun produit trouvé pour « {{ searchQuery }} ».</p>
        <p style="font-size: 14px;">Essayez avec une autre marque ou un mot-clé (ex: Bioderma, Vichy, Zinc, Beurer).</p>
      </div>

      <div class="product-grid" *ngIf="produits.length > 0">
        <div class="product-card" *ngFor="let p of produits">
          <a [routerLink]="['/produit', p.id]" style="text-decoration: none; color: inherit; display: block;">
            <div style="height: 200px; display: flex; align-items: center; justify-content: center; margin-bottom: 18px;">
              <img [src]="'assets/img/' + p.image" [alt]="p.nom" style="max-height: 100%; max-width: 100%; object-fit: contain;">
            </div>
            <span style="font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase;">
              {{ p.marque?.nom || 'ParaSoins' }}
            </span>
            <h3 style="font-size: 15px; margin: 10px 0; height: 44px; overflow: hidden; color: #1e272e; font-weight: 600;">
              {{ p.nom }}
            </h3>
          </a>

          <div>
            <div class="price-tag">{{ p.prix | number:'1.3-3' }} DT</div>
            <button *ngIf="p.stock > 0" (click)="ajouter(p)" class="add-to-cart-small">
              Ajouter au panier
            </button>
            <button *ngIf="p.stock <= 0" disabled style="background: #f1f5f9; color: #94a3b8; border: none; padding: 14px; border-radius: 12px; width: 100%; cursor: not-allowed; font-weight: 600;">
              Indisponible
            </button>
          </div>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .shipping-banner {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 20px;
      padding: 10px 20px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 999px;
      color: #166534;
      font-size: 13px;
      font-weight: 500;
    }

    .shipping-banner .muted {
      color: #4b5563;
      font-weight: 400;
    }

    .shipping-banner .sep {
      color: #86efac;
      font-weight: 700;
    }

    @media (max-width: 640px) {
      .shipping-banner {
        border-radius: 14px;
        padding: 10px 14px;
        font-size: 12px;
      }

      .shipping-banner .sep {
        display: none;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  produits: Produit[] = [];
  notification = '';
  searchQuery = '';

  constructor(
    private catalogueService: CatalogueService,
    private panierService: PanierService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      if (this.searchQuery) {
        this.catalogueService.getProduits({ search: this.searchQuery }).subscribe(data => (this.produits = data));
      } else {
        this.catalogueService.getProduits().subscribe(data => (this.produits = data));
      }
    });
  }

  effacerRecherche(): void {
    this.router.navigate(['/']);
  }

  ajouter(p: Produit): void {
    const res = this.panierService.ajouterAuPanier(p, 1);
    this.notification = res.message;
    setTimeout(() => (this.notification = ''), 2500);
  }
}