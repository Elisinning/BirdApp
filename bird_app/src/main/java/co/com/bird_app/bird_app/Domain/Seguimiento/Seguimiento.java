package co.com.bird_app.bird_app.Domain.Seguimiento;

import co.com.bird_app.bird_app.Domain.Ave.Ave;
import co.com.bird_app.bird_app.Domain.User.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity(name = "Seguimiento")
@Table(name = "seguimientos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Seguimiento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ave_id", nullable = false)
    private Ave ave;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private User usuario;

    @Column(nullable = false)
    private Double peso;

    @Column(name = "estado_salud", nullable = false)
    @Enumerated(EnumType.STRING)
    private EstadoSalud estadoSalud;

    @Column(name = "fecha_seguimiento", nullable = false)
    private LocalDateTime fechaSeguimiento;

    private String comentarios;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    @PrePersist
    protected void onCreate() {
        fechaRegistro = LocalDateTime.now();
    }

    public enum EstadoSalud {
        excelente,
        bueno,
        regular,
        malo,
        critico
    }
} 