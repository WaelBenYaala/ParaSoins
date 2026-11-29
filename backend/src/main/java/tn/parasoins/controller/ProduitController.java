package tn.parasoins.controller;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.parasoins.dto.ProduitRequest;
import tn.parasoins.entity.Produit;
import tn.parasoins.service.ProduitService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProduitController {

    private final ProduitService produitService;

    public ProduitController(ProduitService produitService) {
        this.produitService = produitService;
    }

    @GetMapping("/produits")
    public List<Produit> getAllProduits(@RequestParam(required = false) Long categorieId,
                                        @RequestParam(required = false) Long sousCategorieId,
                                        @RequestParam(required = false) Long marqueId,
                                        @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return produitService.searchProduits(search);
        }
        if (categorieId != null) {
            return produitService.getProduitsByCategorie(categorieId);
        }
        if (sousCategorieId != null) {
            return produitService.getProduitsBySousCategorie(sousCategorieId);
        }
        if (marqueId != null) {
            return produitService.getProduitsByMarque(marqueId);
        }
        return produitService.getAllProduits();
    }

    @GetMapping("/produits/{id}")
    public ResponseEntity<?> getProduitById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(produitService.getProduitById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/admin/produits")
    public ResponseEntity<?> createProduit(@RequestBody ProduitRequest request) {
        return ResponseEntity.ok(produitService.createProduit(request));
    }

    @PutMapping("/admin/produits/{id}")
    public ResponseEntity<?> updateProduit(@PathVariable Long id, @RequestBody ProduitRequest request) {
        return ResponseEntity.ok(produitService.updateProduit(id, request));
    }

    @PatchMapping("/admin/produits/{id}/stock")
    public ResponseEntity<?> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(produitService.updateStock(id, body.get("stock")));
    }

    @DeleteMapping("/admin/produits/{id}")
    public ResponseEntity<?> deleteProduit(@PathVariable Long id) {
        try {
            produitService.deleteProduit(id);
            return ResponseEntity.ok(Map.of("message", "Produit supprimé avec succès."));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Impossible de supprimer ce produit car il est présent dans une ou plusieurs commandes."));
        }
    }
}