import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Categorie, SousCategorie } from '../../models/parasoins.models';
import { CatalogueService } from '../../services/catalogue.service';
import { AuthService } from '../../services/auth.service';
import { PanierService } from '../../services/panier.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a routerLink="/" class="logo-container">
          <div class="logo-badge">
            <span>🌿</span>
          </div>
          <div class="logo-text">
            <h1>Para<span>Soins</span></h1>
            <span class="logo-tagline">Expertise Bien-être</span>
          </div>
        </a>

        <form (ngSubmit)="rechercher()" class="header-search">
          <input type="text" [(ngModel)]="searchTerm" name="searchTerm"
                 placeholder="Rechercher un produit, une marque (ex: Vichy)...">
          <button type="submit" aria-label="Rechercher">🔍</button>
        </form>

        <div class="header-actions">
          <ng-container *ngIf="auth.isLoggedIn; else guestLinks">
            <a *ngIf="auth.isAdmin" routerLink="/admin/dashboard" class="admin-link">
              ⚙️ Back-office Admin
            </a>
            <a routerLink="/mes-commandes" class="action-link">
              📦 <span class="action-label">Mes Commandes</span>
            </a>
            <a routerLink="/favoris" class="action-link">
              ❤️ <span class="action-label">Favoris</span>
            </a>
          </ng-container>
          <ng-template #guestLinks>
            <a routerLink="/connexion" class="guest-link">Connexion</a>
            <a routerLink="/inscription" class="guest-link guest-signup">Inscription</a>
          </ng-template>

          <a routerLink="/panier" class="cart-btn">
            🛒 Panier ({{ panier.nombreArticles }})
          </a>

          <a *ngIf="auth.isLoggedIn"
             routerLink="/mon-compte"
             class="profile-icon-btn"
             [attr.title]="'Mon profil (' + (auth.currentUser?.nom || '') + ')'"
             aria-label="Mon profil">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </a>
        </div>
      </div>
    </header>

    <nav class="main-nav">
      <div class="container nav-inner">
        <a routerLink="/" class="nav-item">🏠 ACCUEIL</a>
        <div class="dropdown" *ngFor="let cat of categories">
          <a [routerLink]="['/categorie', cat.id]" class="nav-item">{{ cat.nom | uppercase }} ▾</a>
          <div class="dropdown-content" *ngIf="cat.sousCategories && cat.sousCategories.length > 0">
            <div class="dropdown-grid">
              <div class="column" *ngFor="let grp of getGroupes(cat)">
                <h4>{{ grp }}</h4>
                <ul>
                  <li *ngFor="let sub of getSousCategoriesByGroupe(cat, grp)">
                    <a [routerLink]="['/boutique', sub.id]">{{ sub.nom }}</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .site-header {
      padding: 16px 0;
      background: white;
      border-bottom: 1px solid #edf2f7;
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: nowrap;
    }

    .logo-container {
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .logo-badge {
      background: linear-gradient(135deg, #27ae60, #2ecc71);
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 15px rgba(39, 174, 96, 0.2);
      color: white;
      font-size: 22px;
    }

    .logo-text {
      display: flex;
      flex-direction: column;
    }

    .logo-text h1 {
      margin: 0;
      font-family: 'Montserrat', sans-serif;
      font-weight: 800;
      color: #1e272e;
      font-size: 24px;
      letter-spacing: -1px;
      line-height: 1;
    }

    .logo-text h1 span {
      color: #27ae60;
    }

    .logo-tagline {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #94a3b8;
      font-weight: 700;
      margin-top: 2px;
    }

    .header-search {
      flex: 1 1 300px;
      max-width: 440px;
      min-width: 180px;
      display: flex;
      align-items: center;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }

    .header-search input {
      flex: 1;
      min-width: 0;
      border: none;
      background: transparent;
      padding: 11px 14px;
      font-size: 13px;
      outline: none;
    }

    .header-search button {
      background: #27ae60;
      color: white;
      border: none;
      padding: 11px 16px;
      cursor: pointer;
      font-weight: 700;
      font-size: 13px;
    }

    .header-actions {
      display: flex;
      gap: 14px;
      align-items: center;
      flex-shrink: 0;
      margin-left: auto;
    }

    .admin-link {
      text-decoration: none;
      color: #27ae60;
      font-weight: 700;
      font-size: 13px;
      background: #eafaf1;
      padding: 8px 12px;
      border-radius: 8px;
      white-space: nowrap;
    }

    .action-link {
      text-decoration: none;
      color: #64748b;
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
    }

    .action-link:hover {
      color: #1e272e;
    }

    .guest-link {
      text-decoration: none;
      color: #1e272e;
      font-weight: 600;
      font-size: 14px;
      white-space: nowrap;
    }

    .guest-signup {
      color: #27ae60;
    }

    .cart-btn {
      text-decoration: none;
      background: #1e272e;
      padding: 10px 16px;
      border-radius: 10px;
      color: white;
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
    }

    .profile-icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #f1f5f9;
      border: 1.5px solid #e2e8f0;
      color: #1e272e;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      flex-shrink: 0;
      transition: all 0.2s ease;
    }

    .profile-icon-btn:hover {
      background: #eafaf1;
      border-color: #27ae60;
      color: #27ae60;
      transform: translateY(-1px);
    }

    .main-nav {
      position: sticky;
      top: 0;
      z-index: 999;
      background: white;
      border-bottom: 1px solid #edf2f7;
      box-shadow: 0 4px 12px rgba(0,0,0,0.03);
    }

    .nav-inner {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 4px;
    }

    .nav-item {
      padding: 14px 16px;
      text-decoration: none;
      color: #1e272e;
      font-weight: 600;
      font-size: 13px;
      transition: 0.3s;
      display: inline-block;
    }

    .nav-item:hover { color: #27ae60; }

    .dropdown { position: relative; }

    .dropdown-content {
      display: none;
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      background: white;
      width: min(520px, 90vw);
      box-shadow: 0 15px 35px rgba(0,0,0,0.1);
      border-radius: 0 0 15px 15px;
      padding: 22px;
      border-top: 4px solid #27ae60;
      z-index: 1000;
    }

    .dropdown:hover .dropdown-content { display: block; }

    .dropdown-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 18px;
    }

    .column h4 {
      color: #27ae60;
      font-size: 13px;
      margin: 0 0 10px 0;
      border-bottom: 1px solid #f1f1f1;
      padding-bottom: 6px;
      text-transform: uppercase;
    }

    .column ul { list-style: none; padding: 0; margin: 0; }
    .column ul li { margin-bottom: 8px; }
    .column ul li a { text-decoration: none; color: #718096; font-size: 13px; }
    .column ul li a:hover { color: #27ae60; }

    /* Smaller / split-screen windows: keep Logo left & Actions/Profile right, search moves below */
    @media (max-width: 992px) {
      .header-inner {
        flex-wrap: wrap;
        gap: 12px;
      }

      .logo-container {
        order: 1;
      }

      .header-actions {
        order: 2;
        margin-left: auto;
        gap: 10px;
      }

      .header-search {
        order: 3;
        flex: 1 1 100%;
        max-width: 100%;
      }

      .dropdown-content {
        left: 0;
        transform: none;
        width: min(360px, 88vw);
      }
    }

    @media (max-width: 640px) {
      .action-label {
        display: none;
      }

      .cart-btn {
        padding: 9px 12px;
        font-size: 12px;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  categories: Categorie[] = [];
  searchTerm = '';

  constructor(
    private catalogueService: CatalogueService,
    private router: Router,
    public auth: AuthService,
    public panier: PanierService
  ) {}

  ngOnInit(): void {
    this.catalogueService.getCategories().subscribe({
      next: data => (this.categories = data),
      error: () => (this.categories = [])
    });
  }

  rechercher(): void {
    const q = this.searchTerm.trim();
    this.router.navigate(['/'], { queryParams: q ? { search: q } : {} });
  }

  getGroupes(cat: Categorie): string[] {
    if (!cat.sousCategories) return [];
    return Array.from(new Set(cat.sousCategories.map(s => s.groupe)));
  }

  getSousCategoriesByGroupe(cat: Categorie, groupe: string): SousCategorie[] {
    return (cat.sousCategories || []).filter(s => s.groupe === groupe);
  }
}