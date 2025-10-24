package co.com.bird_app.bird_app.Domain.Seguimiento;

import java.time.LocalDateTime;

public record DatosSeguimiento(
    Double peso,
    Seguimiento.EstadoSalud estadoSalud,
    LocalDateTime fechaSeguimiento,
    String comentarios
) {} 