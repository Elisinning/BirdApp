package co.com.bird_app.bird_app.Controller;

import co.com.bird_app.bird_app.Domain.Especie.Especie;
import co.com.bird_app.bird_app.Domain.Especie.EspecieRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/especies")
@CrossOrigin(origins = "*")
public class EspecieController {
    private static final Logger logger = LoggerFactory.getLogger(EspecieController.class);

    @Autowired
    private EspecieRepository especieRepository;

    // DTO para evitar la recursión infinita
    public record EspecieDTO(
        Long id,
        String nombreCientifico,
        String nombreComun,
        String descripcion
    ) {
        public static EspecieDTO fromEntity(Especie especie) {
            return new EspecieDTO(
                especie.getId(),
                especie.getNombreCientifico(),
                especie.getNombreComun(),
                especie.getDescripcion()
            );
        }
    }

    @GetMapping
    public ResponseEntity<List<EspecieDTO>> listarEspecies() {
        try {
            // Verificar el conteo total de especies
            especieRepository.logEspeciesCount();
            
            List<Especie> especies = especieRepository.findAll();
            logger.info("Especies encontradas en findAll(): {}", especies.size());
            
            // Log detallado de cada especie
            especies.forEach(especie -> 
                logger.debug("Especie encontrada - ID: {}, Nombre común: {}, Nombre científico: {}", 
                    especie.getId(), 
                    especie.getNombreComun(), 
                    especie.getNombreCientifico())
            );
            
            List<EspecieDTO> especiesDTO = especies.stream()
                .map(EspecieDTO::fromEntity)
                .collect(Collectors.toList());
            
            logger.info("Total de especies DTO a devolver: {}", especiesDTO.size());
            return ResponseEntity.ok(especiesDTO);
        } catch (Exception e) {
            logger.error("Error al obtener especies: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/registro-aves")
    public ResponseEntity<List<EspecieDTO>> listarEspeciesParaRegistro() {
        try {
            // Obtener solo las dos especies específicas para registro de aves
            List<Especie> especies = especieRepository.findByNombreComunIn(
                List.of("Gallina Criolla", "Pollo Semicriollo")
            );
            
            logger.info("Especies para registro de aves encontradas: {}", especies.size());
            
            List<EspecieDTO> especiesDTO = especies.stream()
                .map(EspecieDTO::fromEntity)
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(especiesDTO);
        } catch (Exception e) {
            logger.error("Error al obtener especies para registro: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
} 