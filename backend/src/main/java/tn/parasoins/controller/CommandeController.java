package tn.parasoins.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tn.parasoins.dto.CommandeRequest;
import tn.parasoins.entity.Commande;
import tn.parasoins.service.CommandeService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommandeController {

    private final CommandeService commandeService;

    public CommandeController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    private boolean isOwnerOrAdmin(Authentication auth, Long targetUserId) {
        if (auth == null) return false;
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) return true;
        return auth.getDetails() instanceof Long userId && userId.equals(targetUserId);
    }

    @PostMapping("/commandes")
    public ResponseEntity<?> passerCommande(@RequestBody CommandeRequest request) {
        try {
            Commande created = commandeService.passerCommande(request);
            return ResponseEntity.ok(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/commandes/client/{clientId}")
    public ResponseEntity<?> getCommandesClient(@PathVariable Long clientId, Authentication authentication) {
        if (!isOwnerOrAdmin(authentication, clientId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé."));
        }
        return ResponseEntity.ok(commandeService.getCommandesByClient(clientId));
    }

    @GetMapping("/commandes/{id}")
    public ResponseEntity<?> getCommandeById(@PathVariable Long id, Authentication authentication) {
        try {
            Commande commande = commandeService.getCommandeById(id);
            if (commande.getClient() != null && !isOwnerOrAdmin(authentication, commande.getClient().getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé."));
            }
            return ResponseEntity.ok(commande);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/admin/commandes")
    public List<Commande> getAllCommandesAdmin() {
        return commandeService.getAllCommandes();
    }

    @PatchMapping("/admin/commandes/{id}/statut")
    public ResponseEntity<?> updateStatut(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            Commande updated = commandeService.updateStatutCommande(id, body.get("statut"));
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}