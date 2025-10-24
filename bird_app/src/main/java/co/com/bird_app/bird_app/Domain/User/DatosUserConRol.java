package co.com.bird_app.bird_app.Domain.User;

import co.com.bird_app.bird_app.Domain.Direccion.Direccion;

public record DatosUserConRol(
    Long id,
    String username,
    String name,
    String email,
    String cedula,
    String telefono,
    Direccion direccion,
    String role
) {
    public DatosUserConRol(User user) {
        this(
            user.getId(),
            user.getUsername(),
            user.getName(),
            user.getEmail(),
            user.getCedula(),
            user.getTelefono(),
            user.getDireccion_id(),
            user.getRole()
        );
    }
}
