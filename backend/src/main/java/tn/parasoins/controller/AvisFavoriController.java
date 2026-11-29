
package tn.parasoins.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import tn.parasoins.entity.Avis;
import tn.parasoins.entity.Favori;
import tn.parasoins.entity.Produit;
import tn.parasoins.entity.User;

import tn.parasoins.repository.AvisRepository;
import tn.parasoins.repository.FavoriRepository;
import tn.parasoins.repository.ProduitRepository;
import tn.parasoins.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class AvisFavoriController {

    private final AvisRepository avisRepository;
    private final FavoriRepository favoriRepository;
    private final ProduitRepository produitRepository;
    private final UserRepository userRepository;

    public AvisFavoriController(
            AvisRepository avisRepository,
            FavoriRepository favoriRepository,
            ProduitRepository produitRepository,
            UserRepository userRepository) {

        this.avisRepository = avisRepository;
        this.favoriRepository = favoriRepository;
        this.produitRepository = produitRepository;
        this.userRepository = userRepository;
    }

    // Public : lire les avis d'un produit
    @GetMapping("/produits/{produitId}/avis")
    public List<Map<String, Object>> getAvisProduit(
            @PathVariable Long produitId) {

        return avisRepository
                .findByProduitIdOrderByDateAvisDesc(produitId)
                .stream()
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "auteur", a.getUser().getNom(),
                        "note", a.getNote(),
                        "commentaire", a.getCommentaire(),
                        "dateAvis", a.getDateAvis().toString()
                ))
                .toList();
    }

    // Authentifié : publier un avis
    @PostMapping("/avis")
    public ResponseEntity<?> ajouterAvis(
            @RequestBody Map<String, Object> body,
            Authentication auth) {

        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        ));

        Long produitId = Long.valueOf(
                body.get("produitId").toString()
        );

        int note = Integer.parseInt(
                body.get("note").toString()
        );

        String commentaire = body.get("commentaire") != null
                ? body.get("commentaire").toString().trim()
                : "";

        if (note < 1 || note > 5) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "La note doit être comprise entre 1 et 5."
                    )
            );
        }

        if (commentaire.isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Veuillez saisir un commentaire."
                    )
            );
        }

        Produit produit = produitRepository.findById(produitId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Produit introuvable."
                        ));

        Avis saved = avisRepository.save(
                new Avis(user, produit, note, commentaire)
        );

        return ResponseEntity.ok(
                Map.of(
                        "id", saved.getId(),
                        "auteur", user.getNom(),
                        "note", saved.getNote(),
                        "commentaire", saved.getCommentaire(),
                        "dateAvis", saved.getDateAvis().toString()
                )
        );
    }

    // Authentifié : lister les produits favoris du client connecté
    @GetMapping("/favoris")
    public List<Produit> getMesFavoris(Authentication auth) {

        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        ));

        return favoriRepository
                .findByUserIdOrderByIdDesc(user.getId())
                .stream()
                .map(Favori::getProduit)
                .toList();
    }

    // Authentifié : ajouter ou retirer un produit des favoris
    @PostMapping("/favoris/{produitId}")
    public ResponseEntity<?> toggleFavori(
            @PathVariable Long produitId,
            Authentication auth) {

        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        ));

        Optional<Favori> existing =
                favoriRepository.findByUserIdAndProduitId(
                        user.getId(),
                        produitId
                );

        if (existing.isPresent()) {

            favoriRepository.delete(existing.get());

            return ResponseEntity.ok(
                    Map.of(
                            "isFavorite", false,
                            "message", "Retiré de vos favoris."
                    )
            );
        }

        Produit produit = produitRepository.findById(produitId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Produit introuvable."
                        ));

        favoriRepository.save(
                new Favori(user, produit)
        );

        return ResponseEntity.ok(
                Map.of(
                        "isFavorite", true,
                        "message", "Ajouté à vos favoris !"
                )
        );
    }
}
