package co.com.bird_app.bird_app.Domain.User;

import co.com.bird_app.bird_app.Domain.Ave.Ave;
import co.com.bird_app.bird_app.Domain.Direccion.Direccion;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Table(name = "users")
@Entity(name = "User")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class User implements UserDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username;
    private String password;
    private String name;
    private String email;
    private String cedula;
    private String telefono;
    
    private String role = "USER";
    
    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "direccion_id", referencedColumnName = "id")
    private Direccion direccion_id;
    
    @ManyToMany
    @JoinTable(
        name = "user_aves",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "ave_id")
    )
    private Set<Ave> aves = new HashSet<>();

    public User (DatosUser datosUser,String password){
        this.username = datosUser.user();
        this.password = password;
        this.name = datosUser.name();
        this.email = datosUser.email();
        this.cedula = datosUser.cedula();
        this.telefono = datosUser.telefono();
        this.direccion_id = new Direccion(datosUser.direccion());
        this.role = "USER";
    }

    public Long getId() {
        return this.id;
    }

    public void setPassword(String password) {
        this.password = password;
    }
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + this.role));
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
