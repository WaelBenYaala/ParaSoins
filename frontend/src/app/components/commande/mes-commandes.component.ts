import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Commande } from '../../models/parasoins.models';
import { CommandeService } from '../../services/commande.service';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-mes-commandes',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  template: `
    <app-header></app-header>

    <main class="container" style="max-width: 900px; padding: 45px 20px;">
      <div style="margin-bottom: 30px;">
        <h2 style="font-size: 28px; margin-bottom: 5px; font-family: 'Montserrat', sans-serif;">📦 Mes Commandes</h2>
        <p style="color: #475569; margin: 0;">Historique et suivi de l'état de traitement de vos achats chez ParaSoins</p>
      </div>

      <div *ngFor="let cmd of commandes" style="background: white; border-radius: 20px; padding: 25px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); border: 1px solid #f1f5f9;">
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 14px; margin-bottom: 14px;">
          <div>
            <span style="color: #64748b; font-size: 12px;">Référence</span><br>
            <strong style="font-size: 16px;">Commande #{{ cmd.id }}</strong>
          </div>
          <div style="text-align: right;">
            <span style="color: #64748b; font-size: 12px;">Date</span><br>
            <span style="font-weight: 600;">{{ cmd.dateCommande | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: 700; text-transform: uppercase; background: #e0f2fe; color: #075985;">
              {{ cmd.statut }}
            </span>
            <div style="margin-top: 12px;">
              <span style="color: #64748b; font-size: 13px;">Montant Total TTC : </span>
              <strong style="font-size: 18px; color: #27ae60;">{{ cmd.totalCommande | number:'1.3-3' }} DT</strong>
            </div>
          </div>
          <a [routerLink]="['/commande-details', cmd.id]" style="background: #f8fafc; color: #27ae60; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 18px; border-radius: 12px; border: 1px solid #e2e8f0;">
            Détails de commande →
          </a>
        </div>
      </div>

      <div *ngIf="commandes.length === 0" style="text-align: center; padding: 70px 20px; background: white; border-radius: 24px;">
        <div style="font-size: 55px; margin-bottom: 15px;">🛍️</div>
        <h3>Aucune commande enregistrée</h3>
        <a routerLink="/" style="color: #27ae60; font-weight: 700; text-decoration: none;">Découvrir nos produits →</a>
      </div>
    </main>
  `
})
export class MesCommandesComponent implements OnInit {
  commandes: Commande[] = [];

  constructor(private commandeService: CommandeService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.currentUser;
    if (u) {
      this.commandeService.getCommandesClient(u.id).subscribe(data => (this.commandes = data));
    }
  }
}
