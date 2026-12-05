package cl.stog.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PerfilRequest(
        @NotBlank(message = "El correo es obligatorio") @Size(max = 100, message = "El correo no puede superar 100 caracteres")
        @Pattern(regexp = Reglas.CORREO_PERMITIDO, message = Reglas.MENSAJE_CORREO) String correo,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 50, message = "El nombre no puede superar 50 caracteres") String nombre,
        @NotBlank(message = "Los apellidos son obligatorios") @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres") String apellidos,
        @Size(min = 6, max = 20, message = "La contraseña debe tener entre 6 y 20 caracteres") String contrasena) {
}
