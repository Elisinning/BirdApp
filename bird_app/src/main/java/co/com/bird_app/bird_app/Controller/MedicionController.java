package co.com.bird_app.bird_app.Controller;

import co.com.bird_app.bird_app.Domain.Medicion.DatosTemperaturaHumedadDTO;
import co.com.bird_app.bird_app.Domain.Medicion.TemperaturaHumedad;
import co.com.bird_app.bird_app.Domain.Medicion.TemperaturaHumedadRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/mediciones")
@CrossOrigin(origins = "*") // Permitir peticiones desde cualquier origen
public class MedicionController {

    @Autowired
    private TemperaturaHumedadRepository repository;

    @PostMapping("/guardar")
    public ResponseEntity<TemperaturaHumedad> guardarMedicion(@RequestBody @Valid DatosTemperaturaHumedadDTO datos) {
        TemperaturaHumedad nuevaMedicion = new TemperaturaHumedad();
        nuevaMedicion.setTemperatura(datos.temperatura());
        nuevaMedicion.setHumedad(datos.humedad());
        nuevaMedicion.setFechaHora(LocalDateTime.now());
        
        repository.save(nuevaMedicion);
        return ResponseEntity.ok(nuevaMedicion);
    }

    @GetMapping("/listar")
    public ResponseEntity<List<TemperaturaHumedad>> listarMediciones() {
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/ultima")
    public ResponseEntity<TemperaturaHumedad> obtenerUltimaMedicion() {
        return repository.findTopByOrderByFechaHoraDesc()
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
} 