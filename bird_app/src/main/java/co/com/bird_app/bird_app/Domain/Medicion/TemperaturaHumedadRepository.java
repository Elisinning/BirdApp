package co.com.bird_app.bird_app.Domain.Medicion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface TemperaturaHumedadRepository extends JpaRepository<TemperaturaHumedad, Long> {
    Optional<TemperaturaHumedad> findTopByOrderByFechaHoraDesc();
} 