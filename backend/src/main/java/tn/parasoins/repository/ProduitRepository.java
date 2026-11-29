package tn.parasoins.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.parasoins.entity.Produit;
import java.util.List;

public interface ProduitRepository extends JpaRepository<Produit, Long> {
    List<Produit> findByCategorieId(Long categorieId);
    List<Produit> findBySousCategorieIdOrderByNomAsc(Long sousCategorieId);
    List<Produit> findByMarqueId(Long marqueId);
    List<Produit> findAllByOrderByIdDesc();

    @Query("SELECT p FROM Produit p LEFT JOIN p.marque m " +
            "WHERE LOWER(p.nom) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "OR LOWER(m.nom) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "ORDER BY p.id DESC")
    List<Produit> searchProduits(@Param("q") String q);
}