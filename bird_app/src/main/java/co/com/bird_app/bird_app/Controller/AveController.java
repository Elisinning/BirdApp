package co.com.bird_app.bird_app.Controller;

import co.com.bird_app.bird_app.Domain.Ave.Ave;
import co.com.bird_app.bird_app.Domain.Ave.AveRepository;
import co.com.bird_app.bird_app.Domain.Ave.DatosAve;
import co.com.bird_app.bird_app.Domain.Especie.Especie;
import co.com.bird_app.bird_app.Domain.Especie.EspecieRepository;
import co.com.bird_app.bird_app.Domain.User.User;
import co.com.bird_app.bird_app.Domain.User.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.hibernate.Hibernate;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;
import co.com.bird_app.bird_app.Domain.Seguimiento.Seguimiento;
import co.com.bird_app.bird_app.Domain.Seguimiento.SeguimientoRepository;
import co.com.bird_app.bird_app.Domain.Seguimiento.DatosSeguimiento;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/aves")
@CrossOrigin(origins = "*")
public class AveController {
    private static final Logger logger = LoggerFactory.getLogger(AveController.class);

    // DTO para evitar la recursión infinita
    public record AveDTO(
        Long id,
        String nombre,
        String descripcion,
        Long especieId,
        String nombreEspecie,
        List<SeguimientoDTO> seguimientos
    ) {
        public static AveDTO fromEntity(Ave ave) {
            return new AveDTO(
                ave.getId(),
                ave.getNombre(),
                ave.getDescripcion(),
                ave.getEspecie() != null ? ave.getEspecie().getId() : null,
                ave.getEspecie() != null ? ave.getEspecie().getNombreComun() : null,
                ave.getSeguimientos() != null ? 
                    ave.getSeguimientos().stream()
                        .map(SeguimientoDTO::fromEntity)
                        .sorted((a, b) -> b.fechaSeguimiento().compareTo(a.fechaSeguimiento()))
                        .collect(Collectors.toList()) 
                    : List.of()
            );
        }
    }

    // DTO para los detalles del ave incluyendo seguimientos
    public record DetalleAveDTO(
        Long id,
        String nombre,
        String descripcion,
        Long especieId,
        String nombreEspecie,
        List<SeguimientoDTO> seguimientos
    ) {
        public static DetalleAveDTO fromEntity(Ave ave) {
            return new DetalleAveDTO(
                ave.getId(),
                ave.getNombre(),
                ave.getDescripcion(),
                ave.getEspecie() != null ? ave.getEspecie().getId() : null,
                ave.getEspecie() != null ? ave.getEspecie().getNombreComun() : null,
                ave.getSeguimientos() != null ? 
                    ave.getSeguimientos().stream()
                        .map(SeguimientoDTO::fromEntity)
                        .sorted((a, b) -> b.fechaSeguimiento().compareTo(a.fechaSeguimiento()))
                        .collect(Collectors.toList()) 
                    : List.of()
            );
        }
    }

    public record SeguimientoDTO(
        Long id,
        Double peso,
        Seguimiento.EstadoSalud estadoSalud,
        LocalDateTime fechaSeguimiento,
        String comentarios,
        String nombreUsuario
    ) {
        public static SeguimientoDTO fromEntity(Seguimiento seguimiento) {
            return new SeguimientoDTO(
                seguimiento.getId(),
                seguimiento.getPeso(),
                seguimiento.getEstadoSalud(),
                seguimiento.getFechaSeguimiento(),
                seguimiento.getComentarios(),
                seguimiento.getUsuario().getUsername()
            );
        }
    }

    @Autowired
    private AveRepository aveRepository;

    @Autowired
    private EspecieRepository especieRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SeguimientoRepository seguimientoRepository;

    @PostMapping
    @Transactional
    public ResponseEntity<?> registrarAve(@RequestBody DatosAve datosAve) {
        try {
            // Obtener el usuario autenticado
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                logger.error("Usuario no autenticado");
                return ResponseEntity.status(401).body("Usuario no autenticado");
            }

            String username = authentication.getName();
            User user = userRepository.findUserByUsername(username);
            if (user == null) {
                logger.error("Usuario no encontrado: {}", username);
                return ResponseEntity.status(401).body("Usuario no encontrado");
            }
            logger.debug("Usuario autenticado: {}", user.getUsername());

            // Buscar la especie
            Especie especie = especieRepository.findById(datosAve.especieId())
                    .orElseThrow(() -> new RuntimeException("Especie no encontrada"));
            logger.debug("Especie encontrada: {}", especie.getNombreComun());

            // Crear el ave
            Ave ave = new Ave();
            ave.setNombre(datosAve.nombre());
            ave.setDescripcion(datosAve.descripcion());
            ave.setEspecie(especie);
            
            // Inicializar la colección de usuarios si es null
            if (ave.getUsuarios() == null) {
                ave.setUsuarios(new HashSet<>());
            }
            
            // Verificar si el usuario ya está asociado con el ave
            if (!ave.getUsuarios().contains(user)) {
                ave.getUsuarios().add(user);
                if (user.getAves() == null) {
                    user.setAves(new HashSet<>());
                }
                user.getAves().add(ave);
            } else {
                logger.debug("El usuario {} ya está asociado con el ave", user.getUsername());
            }
            
            // Guardar el ave
            ave = aveRepository.save(ave);
            logger.debug("Ave registrada exitosamente: {} para el usuario: {}", ave.getNombre(), user.getUsername());

            return ResponseEntity.ok(ave);
        } catch (Exception e) {
            logger.error("Error al registrar ave: {}", e.getMessage(), e);
            if (e instanceof org.springframework.dao.DataIntegrityViolationException) {
                return ResponseEntity.badRequest().body("Error: Ya existe una relación entre este usuario y el ave");
            }
            return ResponseEntity.badRequest().body("Error al registrar el ave: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<AveDTO>> listarAves() {
        try {
            List<Ave> aves = aveRepository.findAll();
            logger.info("Aves encontradas en findAll(): {}", aves.size());
            
            // Cargar los seguimientos explícitamente para cada ave
            aves.forEach(ave -> {
                Hibernate.initialize(ave.getSeguimientos());
                logger.debug("Ave encontrada - ID: {}, Nombre: {}, Especie: {}, Seguimientos: {}", 
                    ave.getId(), 
                    ave.getNombre(), 
                    ave.getEspecie() != null ? ave.getEspecie().getNombreComun() : "Sin especie",
                    ave.getSeguimientos() != null ? ave.getSeguimientos().size() : 0);
            });
            
            List<AveDTO> avesDTO = aves.stream()
                .map(AveDTO::fromEntity)
                .collect(Collectors.toList());
            
            logger.info("Total de aves DTO a devolver: {}", avesDTO.size());
            return ResponseEntity.ok(avesDTO);
        } catch (Exception e) {
            logger.error("Error al obtener aves: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/{aveId}/seguimiento")
    @Transactional
    public ResponseEntity<?> registrarSeguimiento(
            @PathVariable Long aveId,
            @RequestBody DatosSeguimiento datosSeguimiento) {
        try {
            // Obtener el usuario autenticado
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                logger.error("Usuario no autenticado");
                return ResponseEntity.status(401).body("Usuario no autenticado");
            }

            String username = authentication.getName();
            User user = userRepository.findUserByUsername(username);
            if (user == null) {
                logger.error("Usuario no encontrado: {}", username);
                return ResponseEntity.status(401).body("Usuario no encontrado");
            }

            // Buscar el ave
            Ave ave = aveRepository.findById(aveId)
                    .orElseThrow(() -> new RuntimeException("Ave no encontrada"));

            // Verificar que el usuario tenga acceso al ave
            if (!ave.getUsuarios().contains(user)) {
                logger.error("El usuario {} no tiene acceso al ave {}", username, aveId);
                return ResponseEntity.status(403).body("No tiene permiso para registrar seguimiento de esta ave");
            }

            // Crear el seguimiento
            Seguimiento seguimiento = new Seguimiento();
            seguimiento.setAve(ave);
            seguimiento.setUsuario(user);
            seguimiento.setPeso(datosSeguimiento.peso());
            seguimiento.setEstadoSalud(datosSeguimiento.estadoSalud());
            seguimiento.setFechaSeguimiento(datosSeguimiento.fechaSeguimiento());
            seguimiento.setComentarios(datosSeguimiento.comentarios());

            // Guardar el seguimiento
            seguimiento = seguimientoRepository.save(seguimiento);
            logger.info("Seguimiento registrado exitosamente para el ave {} por el usuario {}", 
                    ave.getNombre(), user.getUsername());

            return ResponseEntity.ok(seguimiento);
        } catch (Exception e) {
            logger.error("Error al registrar seguimiento: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error al registrar el seguimiento: " + e.getMessage());
        }
    }

    @GetMapping("/{aveId}")
    public ResponseEntity<?> obtenerDetalleAve(@PathVariable Long aveId) {
        try {
            // Obtener el usuario autenticado
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                logger.error("Usuario no autenticado");
                return ResponseEntity.status(401).body("Usuario no autenticado");
            }

            String username = authentication.getName();
            User user = userRepository.findUserByUsername(username);
            if (user == null) {
                logger.error("Usuario no encontrado: {}", username);
                return ResponseEntity.status(401).body("Usuario no encontrado");
            }

            // Buscar el ave y cargar sus seguimientos
            Ave ave = aveRepository.findById(aveId)
                    .orElseThrow(() -> new RuntimeException("Ave no encontrada"));

            // Verificar que el usuario tenga acceso al ave
            if (!ave.getUsuarios().contains(user)) {
                logger.error("El usuario {} no tiene acceso al ave {}", username, aveId);
                return ResponseEntity.status(403).body("No tiene permiso para ver esta ave");
            }

            // Cargar los seguimientos explícitamente
            Hibernate.initialize(ave.getSeguimientos());

            DetalleAveDTO detalleAve = DetalleAveDTO.fromEntity(ave);
            return ResponseEntity.ok(detalleAve);
        } catch (Exception e) {
            logger.error("Error al obtener detalles del ave: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error al obtener los detalles del ave: " + e.getMessage());
        }
    }
} 