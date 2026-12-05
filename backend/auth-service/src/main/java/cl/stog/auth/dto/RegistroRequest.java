package cl.stog.auth.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistroRequest(
        @NotBlank(message = "El correo es obligatorio") @Size(max = 100, message = "El correo no puede superar 100 caracteres")
        @Pattern(regexp = Reglas.CORREO_PERMITIDO, message = Reglas.MENSAJE_CORREO) String correo,
        @NotBlank(message = "La contraseña es obligatoria") @Size(min = 6, max = 20, message = "La contraseña debe tener entre 6 y 20 caracteres") String contrasena,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 50, message = "El nombre no puede superar 50 caracteres") String nombre,
        @NotBlank(message = "Los apellidos son obligatorios") @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres") String apellidos,
        @NotNull(message = "La edad es obligatoria") @Min(value = 18, message = "Debes ser mayor de edad") @Max(value = 100, message = "La edad no es válida") Integer edad) {
}
