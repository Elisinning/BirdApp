package co.com.bird_app.bird_app.Domain.Seguimiento;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
 
@Repository
public interface SeguimientoRepository extends JpaRepository<Seguimiento, Long> {
} 