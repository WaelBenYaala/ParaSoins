import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { CategorieComponent } from './components/categorie/categorie.component';
import { BoutiqueComponent } from './components/boutique/boutique.component';
import { ProduitDetailComponent } from './components/produit-detail/produit-detail.component';
import { LoginComponent } from './components/auth/login.component';
import { InscriptionComponent } from './components/auth/inscription.component';
import { MonCompteComponent } from './components/auth/mon-compte.component';
import { PanierComponent } from './components/panier/panier.component';
import { CommandeComponent } from './components/commande/commande.component';
import { ConfirmationComponent } from './components/commande/confirmation.component';
import { MesCommandesComponent } from './components/commande/mes-commandes.component';
import { CommandeDetailsComponent } from './components/commande/commande-details.component';
import { FavorisComponent } from './components/favoris/favoris.component';
import { AdminLoginComponent } from './components/admin/admin-login.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard.component';
import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'categorie/:id', component: CategorieComponent },
  { path: 'boutique/:id', component: BoutiqueComponent },
  { path: 'produit/:id', component: ProduitDetailComponent },
  { path: 'connexion', component: LoginComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: 'mon-compte', component: MonCompteComponent, canActivate: [authGuard] },
  { path: 'panier', component: PanierComponent },
  { path: 'commande', component: CommandeComponent },
  { path: 'confirmation/:id', component: ConfirmationComponent },
  { path: 'mes-commandes', component: MesCommandesComponent, canActivate: [authGuard] },
  { path: 'commande-details/:id', component: CommandeDetailsComponent, canActivate: [authGuard] },
  { path: 'favoris', component: FavorisComponent, canActivate: [authGuard] },
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];