package cl.stog.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// La contraseña es obligatoria al crear y opcional al editar (vacía = se mantiene la actual)
public record UsuarioRequest(
        @NotBlank(message = "El correo es obligatorio") @Size(max = 100, message = "El correo no puede superar 100 caracteres")
        @Pattern(regexp = Reglas.CORREO_PERMITIDO, message = Reglas.MENSAJE_CORREO) String correo,
        @Size(min = 6, max = 20, message = "La contraseña debe tener entre 6 y 20 caracteres") String contrasena,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 50, message = "El nombre no puede superar 50 caracteres") String nombre,
        @NotBlank(message = "Los apellidos son obligatorios") @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres") String apellidos,
        @NotBlank(message = "Debe seleccionar un tipo de usuario") String rol,
        @Size(max = 9, message = "El RUN debe tener entre 7 y 9 caracteres") String run,
        Integer edad,
        @Size(max = 300, message = "La dirección no puede superar 300 caracteres") String calle,
        @Size(max = 50, message = "El departamento no puede superar 50 caracteres") String departamento,
        @Size(max = 100) String region,
        @Size(max = 100) String comuna) {
}
