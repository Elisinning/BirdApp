package co.com.bird_app.bird_app.Controller;

import co.com.bird_app.bird_app.Domain.Ave.Ave;
import co.com.bird_app.bird_app.Domain.Ave.AveRepository;
import co.com.bird_app.bird_app.Domain.Medicion.TemperaturaHumedad;
import co.com.bird_app.bird_app.Domain.Medicion.TemperaturaHumedadRepository;
import co.com.bird_app.bird_app.Domain.Seguimiento.Seguimiento;
import co.com.bird_app.bird_app.Domain.Seguimiento.SeguimientoRepository;
import co.com.bird_app.bird_app.Domain.User.*;
import co.com.bird_app.bird_app.infra.SecurityFilter;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SecurityFilter securityFilter;

    @Autowired
    private AveRepository aveRepository;

    @Autowired
    private TemperaturaHumedadRepository temperaturaHumedadRepository;

    @Autowired
    private SeguimientoRepository seguimientoRepository;

    @GetMapping("/users/last")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DatosUserConRol>> getLastRegisteredUsers() {
        try {
            List<User> lastUsers = userRepository.findLastRegisteredUsers(PageRequest.of(0, 5));
            List<DatosUserConRol> userData = lastUsers.stream()
                    .map(DatosUserConRol::new)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(userData);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DatosUserConRol>> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<DatosUserConRol> userData = users.stream()
                    .map(DatosUserConRol::new)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(userData);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/users/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> updateUserRole(@RequestBody DatosActualizarRol datos) {
        try {
            User user = userRepository.findUserByUsername(datos.username());
            if (user == null) {
                return ResponseEntity.badRequest().body("Usuario no encontrado");
            }
            
            user.setRole(datos.role());
            userRepository.save(user);
            return ResponseEntity.ok("Rol actualizado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error al actualizar el rol");
        }
    }

    @GetMapping("/user/current")
    public ResponseEntity<DatosUserConRol> getCurrentUser(HttpServletRequest request) {
        try {
            String token = securityFilter.recoverToken(request);
            if (token == null) {
                return ResponseEntity.badRequest().build();
            }
            
            String username = securityFilter.validateToken(token);
            User user = userRepository.findUserByUsername(username);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(new DatosUserConRol(user));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/report")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> generateReport() {
        try {
            Map<String, Object> report = new HashMap<>();
            
            // 1. Totales de aves
            long totalBirds = aveRepository.count();
            report.put("totalBirds", totalBirds);
            
            // 2. Lecturas ambientales más recientes (últimas 10)
            List<TemperaturaHumedad> recentReadings = temperaturaHumedadRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getFechaHora().compareTo(a.getFechaHora()))
                .limit(10)
                .collect(Collectors.toList());
            
            List<Map<String, Object>> readingsData = recentReadings.stream()
                .map(reading -> {
                    Map<String, Object> readingMap = new HashMap<>();
                    readingMap.put("temperatura", reading.getTemperatura());
                    readingMap.put("humedad", reading.getHumedad());
                    readingMap.put("fechaHora", reading.getFechaHora());
                    return readingMap;
                })
                .collect(Collectors.toList());
            report.put("recentReadings", readingsData);
            
            // 3. Últimos usuarios registrados (últimos 10)
            List<User> lastUsers = userRepository.findLastRegisteredUsers(PageRequest.of(0, 10));
            List<Map<String, Object>> usersData = lastUsers.stream()
                .map(user -> {
                    Map<String, Object> userMap = new HashMap<>();
                    userMap.put("username", user.getUsername());
                    userMap.put("name", user.getName());
                    userMap.put("email", user.getEmail());
                    userMap.put("role", user.getRole());
                    userMap.put("id", user.getId());
                    return userMap;
                })
                .collect(Collectors.toList());
            report.put("lastUsers", usersData);
            
            // 4. Observaciones o alertas (aves con estado de salud regular, malo o crítico)
            List<Seguimiento> allSeguimientos = seguimientoRepository.findAll();
            List<Map<String, Object>> alerts = allSeguimientos.stream()
                .filter(s -> s.getEstadoSalud() == Seguimiento.EstadoSalud.regular 
                          || s.getEstadoSalud() == Seguimiento.EstadoSalud.malo 
                          || s.getEstadoSalud() == Seguimiento.EstadoSalud.critico)
                .sorted((a, b) -> b.getFechaSeguimiento().compareTo(a.getFechaSeguimiento()))
                .limit(20)
                .map(seguimiento -> {
                    Map<String, Object> alertMap = new HashMap<>();
                    alertMap.put("aveNombre", seguimiento.getAve().getNombre());
                    alertMap.put("especie", seguimiento.getAve().getEspecie() != null ? 
                        seguimiento.getAve().getEspecie().getNombreComun() : "Sin especie");
                    alertMap.put("estadoSalud", seguimiento.getEstadoSalud().toString());
                    alertMap.put("peso", seguimiento.getPeso());
                    alertMap.put("fechaSeguimiento", seguimiento.getFechaSeguimiento());
                    alertMap.put("comentarios", seguimiento.getComentarios());
                    alertMap.put("usuario", seguimiento.getUsuario().getUsername());
                    return alertMap;
                })
                .collect(Collectors.toList());
            report.put("alerts", alerts);
            
            // Agregar fecha de generación del reporte
            report.put("generatedAt", LocalDateTime.now());
            
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
