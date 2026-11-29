package tn.parasoins.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.parasoins.entity.Favori;
import java.util.List;
import java.util.Optional;

public interface FavoriRepository extends JpaRepository<Favori, Long> {
    List<Favori> findByUserIdOrderByIdDesc(Long userId);
    Optional<Favori> findByUserIdAndProduitId(Long userId, Long produitId);
}