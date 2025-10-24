package co.com.bird_app.bird_app.Domain.User;

import co.com.bird_app.bird_app.Domain.Direccion.DataRegisterDirection;
import co.com.bird_app.bird_app.Domain.Direccion.Direccion;

public record DatosUser(String user,
                        String pass,
                        String name,
                        String email,
                        String cedula,
                        String telefono,
                        DataRegisterDirection direccion) {

}
