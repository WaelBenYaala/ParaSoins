import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Avis, Produit } from '../../models/parasoins.models';
import { CatalogueService } from '../../services/catalogue.service';
import { PanierService } from '../../services/panier.service';
import { AuthService } from '../../services/auth.service';
import { AvisFavoriService } from '../../services/avis-favori.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-produit-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HeaderComponent],
  template: `
    <app-header></app-header>

    <main class="container" *ngIf="produit" style="padding: 40px 20px;">
      <div style="background: white; border-radius: 20px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); display: flex; gap: 40px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 280px; text-align: center;">
          <img [src]="'assets/img/' + produit.image" [alt]="produit.nom" style="max-width: 100%; max-height: 360px; object-fit: contain; border-radius: 15px;">
        </div>

        <div style="flex: 1.3; min-width: 300px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
            <span style="color: #27ae60; font-weight: 700; text-transform: uppercase; font-size: 13px;">
              {{ produit.marque?.nom || 'ParaSoins' }}
            </span>

            <button *ngIf="auth.isLoggedIn" (click)="toggleFavori()"
                    [style.background]="isFavorite ? '#fee2e2' : '#f8fafc'"
                    [style.color]="isFavorite ? '#dc2626' : '#475569'"
                    style="border: 1.5px solid #e2e8f0; padding: 8px 14px; border-radius: 20px; cursor: pointer; font-weight: 700; font-size: 13px;">
              {{ isFavorite ? '❤️ Dans mes favoris' : '🤍 Ajouter aux favoris' }}
            </button>
          </div>

          <h1 style="margin: 8px 0 10px 0; color: #1e272e; font-size: 26px;">{{ produit.nom }}</h1>

          <div *ngIf="avisList.length > 0" style="margin-bottom: 12px; font-size: 14px; color: #f59e0b; font-weight: 700;">
            ★ {{ moyenneNote | number:'1.1-1' }} / 5
            <span style="color: #64748b; font-weight: 500;">({{ avisList.length }} avis)</span>
          </div>

          <div style="font-size: 32px; font-weight: 800; color: #27ae60; margin: 15px 0;">
            {{ produit.prix | number:'1.3-3' }} <span style="font-size: 18px; font-weight: 500;">DT</span>
          </div>

          <div *ngIf="produit.stock > 0"
               [style.background]="produit.stock < 5 ? '#fff4e6' : '#e8fcf0'"
               [style.color]="produit.stock < 5 ? '#e67e22' : '#27ae60'"
               style="display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-bottom: 20px;">
            ● {{ produit.stock < 5 ? 'Plus que ' + produit.stock + ' articles en stock !' : 'En stock (' + produit.stock + ' disponibles)' }}
          </div>
          <div *ngIf="produit.stock <= 0" style="display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; background: #ffeef0; color: #d63031; margin-bottom: 20px;">
            ● Actuellement indisponible
          </div>

          <p style="color: #636e72; line-height: 1.7; margin-bottom: 25px;">{{ produit.description }}</p>

          <div *ngIf="produit.stock > 0" style="display: flex; align-items: center; gap: 15px;">
            <div style="display: flex; align-items: center; border: 2px solid #edf2f7; border-radius: 12px; overflow: hidden;">
              <button (click)="changerQte(-1)" style="padding: 12px 16px; border: none; background: white; cursor: pointer; font-weight: bold;">-</button>
              <span style="width: 45px; text-align: center; font-weight: 700;">{{ quantite }}</span>
              <button (click)="changerQte(1)" style="padding: 12px 16px; border: none; background: white; cursor: pointer; font-weight: bold;">+</button>
            </div>
            <button (click)="ajouter()" class="add-to-cart-small" style="flex: 1;">
              🛒 AJOUTER AU PANIER
            </button>
          </div>

          <div *ngIf="message" style="margin-top: 15px; padding: 12px; border-radius: 10px; background: #dcfce7; color: #166534; font-weight: 600;">
            {{ message }}
          </div>
        </div>
      </div>

      <!-- Section Avis Clients -->
      <section style="margin-top: 35px; background: white; border-radius: 20px; padding: 35px; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
        <h2 style="margin-top: 0; color: #1e272e; font-size: 22px;">⭐ Avis Clients ({{ avisList.length }})</h2>

        <div *ngIf="auth.isLoggedIn; else loginToReview" style="background: #f8fafc; padding: 20px; border-radius: 14px; margin-bottom: 25px;">
          <h3 style="margin-top: 0; font-size: 16px; color: #0f172a;">Laisser une évaluation</h3>

          <div style="margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 13px; font-weight: 600; color: #475569; margin-right: 6px;">Votre note :</span>
            <button *ngFor="let star of [1, 2, 3, 4, 5]" type="button" (click)="nouvelleNote = star"
                    style="background: none; border: none; font-size: 26px; cursor: pointer; padding: 0;"
                    [style.color]="star <= nouvelleNote ? '#f59e0b' : '#cbd5e1'">
              ★
            </button>
          </div>

          <textarea [(ngModel)]="nouveauCommentaire" rows="3" placeholder="Partagez votre avis sur ce produit..."
                    style="width: 100%; padding: 12px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-family: inherit; margin-bottom: 12px;"></textarea>

          <div *ngIf="avisErreur" style="color: #dc2626; font-size: 13px; font-weight: 600; margin-bottom: 10px;">
            ⚠️ {{ avisErreur }}
          </div>

          <button (click)="publierAvis()" style="background: #27ae60; color: white; border: none; padding: 11px 22px; border-radius: 10px; font-weight: 700; cursor: pointer;">
            Publier mon avis
          </button>
        </div>

        <ng-template #loginToReview>
          <p style="background: #f8fafc; padding: 14px 18px; border-radius: 12px; color: #64748b; font-size: 14px; margin-bottom: 25px;">
            <a routerLink="/connexion" style="color: #27ae60; font-weight: 700;">Connectez-vous</a> pour publier un avis ou ajouter ce produit à vos favoris.
          </p>
        </ng-template>

        <div *ngIf="avisList.length === 0" style="color: #94a3b8; font-size: 14px;">
          Aucun avis pour le moment. Soyez le premier à évaluer ce produit !
        </div>

        <div *ngFor="let a of avisList" style="border-top: 1px solid #f1f5f9; padding: 16px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <strong style="color: #1e272e;">{{ a.auteur }}</strong>
            <span style="color: #f59e0b; font-weight: 700;">{{ '★'.repeat(a.note) }}{{ '☆'.repeat(5 - a.note) }}</span>
          </div>
          <p style="margin: 0 0 6px 0; color: #475569; line-height: 1.6;">{{ a.commentaire }}</p>
          <small style="color: #94a3b8;">{{ a.dateAvis | date:'dd/MM/yyyy HH:mm' }}</small>
        </div>
      </section>
    </main>
  `
})
export class ProduitDetailComponent implements OnInit {
  produit?: Produit;
  quantite = 1;
  message = '';
  avisList: Avis[] = [];
  nouvelleNote = 5;
  nouveauCommentaire = '';
  avisErreur = '';
  isFavorite = false;

  constructor(
    private route: ActivatedRoute,
    private catalogueService: CatalogueService,
    private panierService: PanierService,
    private avisFavoriService: AvisFavoriService,
    public auth: AuthService
  ) {}

  get moyenneNote(): number {
    if (this.avisList.length === 0) return 0;
    return this.avisList.reduce((sum, a) => sum + a.note, 0) / this.avisList.length;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.catalogueService.getProduitById(id).subscribe(p => (this.produit = p));
      this.avisFavoriService.getAvis(id).subscribe(list => (this.avisList = list));
      if (this.auth.isLoggedIn) {
        this.avisFavoriService.getFavoris().subscribe(favs => {
          this.isFavorite = favs.some(f => f.id === id);
        });
      }
    }
  }

  changerQte(delta: number): void {
    if (!this.produit) return;
    const next = this.quantite + delta;
    if (next >= 1 && next <= this.produit.stock) {
      this.quantite = next;
    }
  }

  ajouter(): void {
    if (!this.produit) return;
    const res = this.panierService.ajouterAuPanier(this.produit, this.quantite);
    this.message = res.message;
  }

  toggleFavori(): void {
    if (!this.produit) return;
    this.avisFavoriService.toggleFavori(this.produit.id).subscribe(res => {
      this.isFavorite = res.isFavorite;
      this.message = res.message;
      setTimeout(() => (this.message = ''), 2500);
    });
  }

  publierAvis(): void {
    if (!this.produit) return;
    this.avisErreur = '';
    if (!this.nouveauCommentaire.trim()) {
      this.avisErreur = 'Veuillez écrire un commentaire avant de publier.';
      return;
    }
    this.avisFavoriService.ajouterAvis(this.produit.id, this.nouvelleNote, this.nouveauCommentaire).subscribe({
      next: created => {
        this.avisList = [created, ...this.avisList];
        this.nouveauCommentaire = '';
        this.nouvelleNote = 5;
      },
      error: err => {
        this.avisErreur = err.error?.message || 'Impossible de publier votre avis.';
      }
    });
  }
}