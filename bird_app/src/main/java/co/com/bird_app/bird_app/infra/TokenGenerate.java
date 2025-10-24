package co.com.bird_app.bird_app.infra;

import co.com.bird_app.bird_app.Domain.User.User;
import com.auth0.jwt.JWT;
import com.auth0.jwt.JWTVerifier;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTCreationException;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.exceptions.TokenExpiredException;
import com.auth0.jwt.interfaces.DecodedJWT;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
public class TokenGenerate {
    private static final Logger logger = LoggerFactory.getLogger(TokenGenerate.class);
    private static final String ISSUER = "Bird App";

    @Value("${api.security.secret}")
    private String valorSecret;

    public String generarToken(User usuario) {
        if (valorSecret == null || valorSecret.trim().isEmpty()) {
            logger.error("La clave secreta no está configurada correctamente");
            throw new RuntimeException("La clave secreta no está configurada correctamente");
        }
        
        if (usuario == null || usuario.getUsername() == null || usuario.getUsername().trim().isEmpty()) {
            logger.error("Usuario inválido para generar token");
            throw new RuntimeException("Usuario inválido para generar token");
        }

        try {
            Algorithm algorithm = Algorithm.HMAC256(valorSecret);
            Instant expirationDate = generarFechaExpiracion();
            
            logger.debug("Generando token para usuario: {} con expiración: {}", usuario.getUsername(), expirationDate);
            
            return JWT.create()
                    .withIssuer(ISSUER)
                    .withSubject(usuario.getUsername())
                    .withClaim("id", usuario.getId())
                    .withExpiresAt(expirationDate)
                    .sign(algorithm);
        } catch (JWTCreationException exception) {
            logger.error("Error al generar el token: {}", exception.getMessage());
            throw new RuntimeException("Error al generar el token: " + exception.getMessage());
        }
    }

    public String getSujet(String token) {
        if (token == null || token.trim().isEmpty()) {
            logger.error("Token nulo o vacío");
            throw new RuntimeException("Token nulo o vacío");
        }

        if (valorSecret == null || valorSecret.trim().isEmpty()) {
            logger.error("La clave secreta no está configurada correctamente");
            throw new RuntimeException("La clave secreta no está configurada correctamente");
        }

        try {
            Algorithm algorithm = Algorithm.HMAC256(valorSecret);
            DecodedJWT verifier = JWT.require(algorithm)
                    .withIssuer(ISSUER)
                    .build()
                    .verify(token);

            String user = verifier.getSubject();
            if (user == null || user.trim().isEmpty()) {
                logger.error("Usuario no válido en el token");
                throw new RuntimeException("Usuario no válido en el token");
            }

            logger.debug("Token validado exitosamente para usuario: {}", user);
            return user;
        } catch (TokenExpiredException e) {
            logger.error("Token expirado: {}", e.getMessage());
            throw new RuntimeException("Token expirado");
        } catch (JWTVerificationException e) {
            logger.error("Error al verificar el token: {}", e.getMessage());
            throw new RuntimeException("Token inválido: " + e.getMessage());
        }
    }

    private Instant generarFechaExpiracion() {
        return LocalDateTime.now().plusHours(3).toInstant(ZoneOffset.of("-05:00"));
    }
}