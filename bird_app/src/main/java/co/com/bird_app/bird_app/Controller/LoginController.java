package co.com.bird_app.bird_app.Controller;

import co.com.bird_app.bird_app.Domain.User.Login.DatesLogin;
import co.com.bird_app.bird_app.Domain.User.DatosUser;
import co.com.bird_app.bird_app.Domain.User.Login.ResponseLogin;
import co.com.bird_app.bird_app.Domain.User.ResponseRegister;
import co.com.bird_app.bird_app.Domain.User.User;
import co.com.bird_app.bird_app.Domain.User.UserRepository;
import co.com.bird_app.bird_app.infra.DatosJWT;
import co.com.bird_app.bird_app.infra.TokenGenerate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/login")

public class LoginController {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private TokenGenerate tokenGenerate;

    @Autowired
    private PasswordEncoder passwordEncoder;


    @PostMapping("/register")
    public ResponseEntity<ResponseRegister> register(@RequestBody DatosUser datosUser) {
        // Encriptar la contraseña antes de guardar el usuario
        String encryptedPassword = passwordEncoder.encode(datosUser.pass());

        User user = new User(datosUser, encryptedPassword);
        userRepository.save(user);

        System.out.println("Usuario guardado");
        return ResponseEntity.ok(new ResponseRegister());
    }

    @PostMapping
    public ResponseEntity<ResponseLogin> login(@RequestBody DatesLogin datesLogin){
        Authentication authentication = new UsernamePasswordAuthenticationToken(datesLogin.user(),
                datesLogin.pass());
        var usuarioAuth = authenticationManager.authenticate(authentication);
        User user = (User) usuarioAuth.getPrincipal();
        String JWTToken = tokenGenerate.generarToken(user);
        System.out.println(datesLogin);
        return ResponseEntity.ok(new ResponseLogin(JWTToken, user.getRole()));
    }

}
