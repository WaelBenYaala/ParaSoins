import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PanierService } from '../../services/panier.service';
import { AuthService } from '../../services/auth.service';
import { CommandeService } from '../../services/commande.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-commande',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HeaderComponent],
  template: `
    <app-header></app-header>

    <main class="container" style="padding: 40px 20px;">
      <div style="display: flex; gap: 35px; flex-wrap: wrap; align-items: flex-start;">
        <div style="flex: 2; min-width: 320px; background: white; padding: 35px; border-radius: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
          <h2 style="margin-top: 0; font-size: 24px; color: #0f172a;">Livraison & Mode de Paiement</h2>
          <p style="color: #64748b; margin-bottom: 25px;">Renseignez vos coordonnées de livraison et choisissez votre mode de paiement.</p>

          <div *ngIf="erreur" style="background: #fee2e2; color: #991b1b; padding: 14px; border-radius: 12px; margin-bottom: 20px; font-weight: 600;">
            ⚠️ {{ erreur }}
          </div>

          <form (ngSubmit)="validerCommande()">
            <div style="margin-bottom: 18px;">
              <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px;">Nom Complet</label>
              <input type="text" [(ngModel)]="nomClient" name="nomClient" required placeholder="Votre nom et prénom"
                     style="width: 100%; padding: 13px; border: 2px solid #f1f5f9; border-radius: 12px;">
            </div>

            <div style="margin-bottom: 18px;">
              <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px;">Téléphone Mobile (Tunisie)</label>
              <input type="tel" [(ngModel)]="telephone" name="telephone" required placeholder="Ex: 22 123 456"
                     style="width: 100%; padding: 13px; border: 2px solid #f1f5f9; border-radius: 12px;">
            </div>

            <div style="margin-bottom: 18px;">
              <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px;">Adresse de livraison précise</label>
              <textarea [(ngModel)]="adresse" name="adresse" rows="3" required placeholder="Rue, Ville, Gouvernorat..."
                        style="width: 100%; padding: 13px; border: 2px solid #f1f5f9; border-radius: 12px; font-family: inherit;"></textarea>
            </div>

            <div style="margin-bottom: 22px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">Mode de paiement</label>
              <select [(ngModel)]="modePaiement" name="modePaiement"
                      style="width: 100%; padding: 13px; border: 2px solid #f1f5f9; border-radius: 12px; font-weight: 600;">
                <option value="PAIEMENT_LIVRAISON">🤝 Paiement en espèces à la livraison</option>
                <option value="CARTE_BANCAIRE">💳 Carte Bancaire (e-Dinar / Visa / Mastercard)</option>
              </select>
            </div>

            <!-- Formulaire simulé de carte bancaire -->
            <div *ngIf="modePaiement === 'CARTE_BANCAIRE'"
                 style="background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 16px; padding: 20px; margin-bottom: 22px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                <span style="font-weight: 700; color: #0f172a; font-size: 14px;">🔒 Paiement Sécurisé par Carte</span>
                <span style="font-size: 11px; background: #dcfce7; color: #166534; padding: 4px 10px; border-radius: 20px; font-weight: 700;">
                  SSL 256-bit (Démo)
                </span>
              </div>

              <div style="margin-bottom: 12px;">
                <label style="display: block; margin-bottom: 5px; font-size: 13px; font-weight: 600; color: #475569;">Titulaire de la carte</label>
                <input type="text" [(ngModel)]="cardHolder" name="cardHolder" placeholder="NOM PRÉNOM"
                       style="width: 100%; padding: 11px; border: 1.5px solid #cbd5e1; border-radius: 10px; background: white;">
              </div>

              <div style="margin-bottom: 12px;">
                <label style="display: block; margin-bottom: 5px; font-size: 13px; font-weight: 600; color: #475569;">Numéro de carte (16 chiffres)</label>
                <input type="text" [(ngModel)]="cardNumber" name="cardNumber" (input)="formatCardNumber()" maxlength="19"
                       placeholder="4532 1234 5678 9012"
                       style="width: 100%; padding: 11px; border: 1.5px solid #cbd5e1; border-radius: 10px; background: white; letter-spacing: 1px;">
              </div>

              <div style="display: flex; gap: 12px;">
                <div style="flex: 1;">
                  <label style="display: block; margin-bottom: 5px; font-size: 13px; font-weight: 600; color: #475569;">Expiration (MM/AA)</label>
                  <input type="text" [(ngModel)]="cardExpiry" name="cardExpiry" maxlength="5" placeholder="12/28"
                         style="width: 100%; padding: 11px; border: 1.5px solid #cbd5e1; border-radius: 10px; background: white;">
                </div>
                <div style="flex: 1;">
                  <label style="display: block; margin-bottom: 5px; font-size: 13px; font-weight: 600; color: #475569;">CVV</label>
                  <input type="password" [(ngModel)]="cardCvv" name="cardCvv" maxlength="3" placeholder="123"
                         style="width: 100%; padding: 11px; border: 1.5px solid #cbd5e1; border-radius: 10px; background: white;">
                </div>
              </div>
            </div>

            <button type="submit" [disabled]="enCours"
                    style="width: 100%; background: #0f172a; color: white; border: none; padding: 18px; border-radius: 14px; font-weight: 700; cursor: pointer; font-size: 15px;">
              {{ enCours ? '⏳ Traitement en cours...' : (modePaiement === 'CARTE_BANCAIRE' ? '💳 PAYER ET VALIDER MA COMMANDE' : 'VALIDER MA COMMANDE') }}
            </button>
          </form>
        </div>

        <div style="flex: 1.1; min-width: 280px; background: white; padding: 30px; border-radius: 24px; border: 1px solid #e2e8f0;">
          <h3 style="margin-top: 0; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 14px;">Résumé de la commande</h3>

          <div *ngFor="let item of panier.items" style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px;">
            <span style="color: #64748b;">{{ item.quantite }}x {{ item.produit.nom | slice:0:26 }}...</span>
            <span style="font-weight: 600;">{{ (item.produit.prix * item.quantite) | number:'1.3-3' }} DT</span>
          </div>

          <div style="background: #f8fafc; padding: 18px; border-radius: 14px; margin-top: 20px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
              <span>Sous-total articles</span>
              <span>{{ panier.sousTotal | number:'1.3-3' }} DT</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
              <span>Frais de livraison</span>
              <span style="font-weight: 700; color: #27ae60;">
                {{ panier.fraisLivraison === 0 ? 'GRATUITE' : (panier.fraisLivraison | number:'1.3-3') + ' DT' }}
              </span>
            </div>
            <div style="border-top: 2px solid #e2e8f0; padding-top: 14px; margin-top: 12px; display: flex; justify-content: space-between; font-weight: 800; font-size: 20px;">
              <span>Total TTC</span>
              <span style="color: #27ae60;">{{ panier.totalTtc | number:'1.3-3' }} DT</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  `
})
export class CommandeComponent implements OnInit {
  nomClient = '';
  telephone = '';
  adresse = '';
  modePaiement = 'PAIEMENT_LIVRAISON';
  cardHolder = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvv = '';
  enCours = false;
  erreur = '';

  constructor(
    public panier: PanierService,
    private auth: AuthService,
    private commandeService: CommandeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.panier.items.length === 0) {
      this.router.navigate(['/']);
      return;
    }
    const u = this.auth.currentUser;
    if (u) {
      this.nomClient = u.nom;
      this.cardHolder = u.nom;
      this.telephone = u.telephone || '';
      this.adresse = u.adresse || '';
    }
  }

  formatCardNumber(): void {
    const digits = this.cardNumber.replace(/\D/g, '').slice(0, 16);
    this.cardNumber = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  validerCommande(): void {
    this.erreur = '';

    if (this.modePaiement === 'CARTE_BANCAIRE') {
      const digits = this.cardNumber.replace(/\s/g, '');
      if (!this.cardHolder.trim() || digits.length !== 16 || !/^\d{2}\/\d{2}$/.test(this.cardExpiry) || !/^\d{3}$/.test(this.cardCvv)) {
        this.erreur = 'Veuillez renseigner des coordonnées de carte valides (16 chiffres, MM/AA, CVV à 3 chiffres).';
        return;
      }
    }

    this.enCours = true;
    const articles = this.panier.items.map(i => ({
      produitId: i.produit.id,
      quantite: i.quantite
    }));

    const submitOrder = () => {
      this.commandeService.passerCommande({
        clientId: this.auth.currentUser?.id,
        nomClient: this.nomClient,
        telephone: this.telephone,
        adresse: this.adresse,
        modePaiement: this.modePaiement,
        articles
      }).subscribe({
        next: cmd => {
          this.enCours = false;
          this.panier.viderPanier();
          this.router.navigate(['/confirmation', cmd.id]);
        },
        error: err => {
          this.enCours = false;
          this.erreur = err.error?.message || 'Erreur lors de la validation de la commande.';
        }
      });
    };

    if (this.modePaiement === 'CARTE_BANCAIRE') {
      setTimeout(submitOrder, 700);
    } else {
      submitOrder();
    }
  }
}