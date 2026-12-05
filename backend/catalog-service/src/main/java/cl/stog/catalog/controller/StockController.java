package cl.stog.catalog.controller;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import cl.stog.catalog.dto.ReservaRequest;
import cl.stog.catalog.dto.ReservaResponse;
import cl.stog.catalog.service.StockService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

// El gateway bloquea /api/v1/internal/** hacia afuera; además se exige la cabecera X-Internal-Key
@RestController
@RequestMapping("/api/v1/internal/stock")
@Tag(name = "Interno", description = "Reserva de stock llamada por orders-service (requiere X-Internal-Key)")
public class StockController {

    private final StockService servicio;
    private final String claveInterna;

    public StockController(StockService servicio, @Value("${stog.internal-key}") String claveInterna) {
        this.servicio = servicio;
        this.claveInterna = claveInterna;
    }

    @PostMapping("/reserve")
    @Operation(summary = "Descontar stock y calcular el total con los precios vigentes")
    public ReservaResponse reservar(@RequestHeader(value = "X-Internal-Key", required = false) String clave,
                                    @Valid @RequestBody ReservaRequest solicitud) {
        validarClave(clave);
        return servicio.reservar(solicitud);
    }

    @PostMapping("/release")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Devolver stock reservado (compensación)")
    public void liberar(@RequestHeader(value = "X-Internal-Key", required = false) String clave,
                        @Valid @RequestBody ReservaRequest solicitud) {
        validarClave(clave);
        servicio.liberar(solicitud);
    }

    private void validarClave(String clave) {
        boolean valida = clave != null && MessageDigest.isEqual(
                clave.getBytes(StandardCharsets.UTF_8), claveInterna.getBytes(StandardCharsets.UTF_8));
        if (!valida) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acceso interno no autorizado");
        }
    }
}
