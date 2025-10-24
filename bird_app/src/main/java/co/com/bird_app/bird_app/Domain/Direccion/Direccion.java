package co.com.bird_app.bird_app.Domain.Direccion;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity(name = "Direccion")
@Table(name = "direccions")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Direccion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    private String carrera;
    private String calle;
    private String numero;
    private String ciudad;

    public Direccion(DataRegisterDirection direccion) {
        this.carrera = direccion.carrera();
        this.calle = direccion.calle();
        this.numero = direccion.numero();
        this.ciudad = direccion.ciudad();
    }
}
