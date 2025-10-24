package co.com.bird_app.bird_app.Domain.Especie;

import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

@Entity(name = "Especie")
@Table(name = "especies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Especie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "nombre_cientifico")
    private String nombreCientifico;
    
    @Column(name = "nombre_comun")
    private String nombreComun;
    
    private String descripcion;
    
    @OneToMany(mappedBy = "especie")
    private Set<co.com.bird_app.bird_app.Domain.Ave.Ave> aves = new HashSet<>();

    public Especie(DatosEspecie datosEspecie) {
        this.nombreCientifico = datosEspecie.nombreCientifico();
        this.nombreComun = datosEspecie.nombreComun();
        this.descripcion = datosEspecie.descripcion();
    }
} 