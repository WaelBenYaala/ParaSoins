package tn.parasoins.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.parasoins.entity.SousCategorie;
import java.util.List;

public interface SousCategorieRepository extends JpaRepository<SousCategorie, Long> {
    @Query("SELECT s FROM SousCategorie s WHERE s.categorie.id = :categorieId ORDER BY s.groupe ASC")
    List<SousCategorie> findByCategorieIdOrderByGroupeAsc(@Param("categorieId") Long categorieId);
}
