package co.com.bird_app.bird_app.infra;

import co.com.bird_app.bird_app.Domain.User.User;
import co.com.bird_app.bird_app.Domain.User.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
public class SecurityFilter extends OncePerRequestFilter {
    private static final Logger logger = LoggerFactory.getLogger(SecurityFilter.class);
    private static final List<String> PUBLIC_ENDPOINTS = Arrays.asList(
        "/auth/login",
        "/auth/register",
        "/api/mediciones/guardar",
        "/especies/registro-aves"
    );

    @Autowired
    private TokenGenerate tokenGenerate;

    @Autowired
    private UserRepository usuarioRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        logger.debug("Verificando path: {} contra endpoints públicos", path);
        boolean shouldNotFilter = PUBLIC_ENDPOINTS.stream().anyMatch(path::startsWith);
        logger.debug("¿Debería filtrar? {}", !shouldNotFilter);
        return shouldNotFilter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        try {
            String authHeader = request.getHeader("Authorization");
            logger.debug("Authorization header: {}", authHeader);
            
            if (authHeader == null || authHeader.isEmpty() || !authHeader.startsWith("Bearer ")) {
                logger.debug("No valid Authorization header found");
                filterChain.doFilter(request, response);
                return;
            }

            String token = authHeader.replace("Bearer ", "").trim();
            if (token.isEmpty()) {
                logger.debug("Empty token after Bearer prefix removal");
                filterChain.doFilter(request, response);
                return;
            }

            try {
                String username = tokenGenerate.getSujet(token);
                logger.debug("Token validated for user: {}", username);
                
                UserDetails user = usuarioRepository.findByUsername(username);
                if (user == null) {
                    logger.error("User not found for username: {}", username);
                    filterChain.doFilter(request, response);
                    return;
                }

                var authentication = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authentication);
                logger.debug("Authentication set for user: {}", username);
            } catch (Exception e) {
                logger.error("Error validating token: {}", e.getMessage());
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("Token inválido o expirado");
                return;
            }
        } catch (Exception e) {
            logger.error("Unexpected error in SecurityFilter: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("Error interno del servidor");
            return;
        }

        filterChain.doFilter(request, response);
    }

    // Método para recuperar el token del header Authorization
    public String recoverToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || authHeader.isEmpty() || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        return authHeader.replace("Bearer ", "").trim();
    }

    // Método para validar el token y obtener el username
    public String validateToken(String token) {
        if (token == null || token.isEmpty()) {
            return null;
        }
        try {
            return tokenGenerate.getSujet(token);
        } catch (Exception e) {
            logger.error("Error validating token: {}", e.getMessage());
            return null;
        }
    }
}
