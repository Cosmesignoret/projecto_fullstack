package cl.stog.orders.controller;

import java.util.List;
import cl.stog.orders.dto.ActualizarBoletaRequest;
import cl.stog.orders.dto.BoletaRequest;
import cl.stog.orders.dto.BoletaResponse;
import cl.stog.orders.service.BoletaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ordenes")
@Tag(name = "Órdenes", description = "Compra pública; lectura para administrador y vendedor; edición y borrado solo administrador")
public class BoletaController {

    private final BoletaService servicio;

    public BoletaController(BoletaService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    @Operation(summary = "Listar órdenes con su detalle", security = @SecurityRequirement(name = "bearerAuth"))
    public List<BoletaResponse> listar() {
        return servicio.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener una orden (boleta)", security = @SecurityRequirement(name = "bearerAuth"))
    public BoletaResponse obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar una compra: reserva stock en catalog-service y guarda la boleta")
    public BoletaResponse crear(@Valid @RequestBody BoletaRequest datos, Authentication auth) {
        // Con sesión iniciada, el filtro JWT deja el id del usuario en details
        Long usuarioId = auth != null && auth.getDetails() instanceof Long id ? id : null;
        return servicio.crear(datos, usuarioId);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Corregir datos del cliente y dirección de una orden", security = @SecurityRequirement(name = "bearerAuth"))
    public BoletaResponse actualizar(@PathVariable Long id, @Valid @RequestBody ActualizarBoletaRequest datos) {
        return servicio.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar una orden", security = @SecurityRequirement(name = "bearerAuth"))
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
