package co.com.bird_app.bird_app.Domain.Especie;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@Repository
public interface EspecieRepository extends JpaRepository<Especie, Long> {
    Logger logger = LoggerFactory.getLogger(EspecieRepository.class);

    @Query("SELECT COUNT(e) FROM Especie e")
    long countEspecies();

    default void logEspeciesCount() {
        long count = countEspecies();
        logger.info("Número total de especies en la base de datos: {}", count);
    }
    
    // Método para encontrar especies por nombres comunes específicos
    List<Especie> findByNombreComunIn(List<String> nombresComunes);
} 