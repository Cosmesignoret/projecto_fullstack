package cl.stog.auth.controller;

import cl.stog.auth.dto.LoginRequest;
import cl.stog.auth.dto.PerfilRequest;
import cl.stog.auth.dto.RefreshRequest;
import cl.stog.auth.dto.RegistroRequest;
import cl.stog.auth.dto.SesionResponse;
import cl.stog.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión, registro de clientes, renovación de JWT y perfil")
public class AuthController {

    private final AuthService servicio;

    public AuthController(AuthService servicio) {
        this.servicio = servicio;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión: devuelve token de acceso y de renovación")
    public SesionResponse login(@Valid @RequestBody LoginRequest datos) {
        return servicio.iniciarSesion(datos);
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar una cuenta de cliente")
    public SesionResponse registrar(@Valid @RequestBody RegistroRequest datos) {
        return servicio.registrar(datos);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar el token de acceso con el token de renovación")
    public SesionResponse renovar(@Valid @RequestBody RefreshRequest datos) {
        return servicio.renovar(datos.refreshToken());
    }

    @PutMapping("/perfil")
    @Operation(summary = "Actualizar los datos del usuario con sesión iniciada", security = @SecurityRequirement(name = "bearerAuth"))
    public SesionResponse actualizarPerfil(@Valid @RequestBody PerfilRequest datos, Authentication auth) {
        return servicio.actualizarPerfil(auth.getName(), datos);
    }
}
