package co.com.bird_app.bird_app.infra;

import co.com.bird_app.bird_app.Domain.User.User;
import co.com.bird_app.bird_app.Domain.User.UserRepository;
import co.com.bird_app.bird_app.Domain.Direccion.DataRegisterDirection;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Verificar si existe el usuario admin
        if (userRepository.findUserByUsername("admin") == null) {
            System.out.println("Creando usuario administrador por defecto...");
            
            // Crear datos de dirección para el admin
            DataRegisterDirection direccion = new DataRegisterDirection(
                "Calle Admin",
                "Carrera Admin", 
                "Ciudad Admin",
                "123"
            );

            // Crear datos del usuario admin
            co.com.bird_app.bird_app.Domain.User.DatosUser datosAdmin = new co.com.bird_app.bird_app.Domain.User.DatosUser(
                "admin",
                "admin123",
                "Administrador",
                "admin@birdapp.com",
                "12345678",
                "3001234567",
                direccion
            );

            // Encriptar la contraseña
            String encryptedPassword = passwordEncoder.encode(datosAdmin.pass());

            // Crear el usuario admin
            User adminUser = new User(datosAdmin, encryptedPassword);
            adminUser.setRole("ADMIN");

            // Guardar en la base de datos
            userRepository.save(adminUser);
            
            System.out.println("Usuario administrador creado exitosamente!");
            System.out.println("Username: admin");
            System.out.println("Password: admin123");
        } else {
            System.out.println("Usuario administrador ya existe en la base de datos.");
        }
    }
}
