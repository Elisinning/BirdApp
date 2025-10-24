package co.com.bird_app.bird_app.Domain.User;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long> {
    UserDetails findByUsername(String username);
    
    // Método adicional para obtener la entidad User
    User findUserByUsername(String username);
    
    // Método para encontrar usuarios por rol
    List<User> findByRole(String role);
    
    // Método para obtener los últimos usuarios registrados
    @Query("SELECT u FROM User u ORDER BY u.id DESC")
    List<User> findLastRegisteredUsers(Pageable pageable);
    
    // Método para verificar si existe un usuario con username
    boolean existsByUsername(String username);
}
