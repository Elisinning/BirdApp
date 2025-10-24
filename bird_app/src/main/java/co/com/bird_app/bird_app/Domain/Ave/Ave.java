package co.com.bird_app.bird_app.Domain.Ave;

import co.com.bird_app.bird_app.Domain.Especie.Especie;
import co.com.bird_app.bird_app.Domain.User.User;
import co.com.bird_app.bird_app.Domain.Seguimiento.Seguimiento;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

@Entity(name = "Ave")
@Table(name = "aves")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Ave {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String nombre;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "especie_id")
    private Especie especie;
    
    private String descripcion;
    
    @ManyToMany(mappedBy = "aves")
    private Set<User> usuarios = new HashSet<>();

    @OneToMany(mappedBy = "ave", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Seguimiento> seguimientos = new HashSet<>();

    public Ave(DatosAve datosAve) {
        this.nombre = datosAve.nombre();
        this.descripcion = datosAve.descripcion();
    }

    public void agregarUsuario(User usuario) {
        this.usuarios.add(usuario);
        usuario.getAves().add(this);
    }

    public void removerUsuario(User usuario) {
        this.usuarios.remove(usuario);
        usuario.getAves().remove(this);
    }
} 