package cl.stog.orders.dto;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BoletaRequest(
        @NotNull(message = "Faltan los datos del cliente") @Valid Cliente cliente,
        @NotNull(message = "Falta la dirección de entrega") @Valid Direccion direccion,
        @NotEmpty(message = "La compra debe incluir productos") List<@Valid Linea> items) {

    public record Cliente(
            @NotBlank(message = "El nombre es obligatorio") @Size(max = 100, message = "El nombre no puede superar 100 caracteres") String nombre,
            @NotBlank(message = "Los apellidos son obligatorios") @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres") String apellidos,
            @NotBlank(message = "El correo es obligatorio") @Email(message = "El correo no es válido") @Size(max = 100, message = "El correo no puede superar 100 caracteres") String correo) {
    }

    public record Direccion(
            @NotBlank(message = "La calle es obligatoria") @Size(max = 300, message = "La calle no puede superar 300 caracteres") String calle,
            @Size(max = 50, message = "El departamento no puede superar 50 caracteres") String departamento,
            @NotBlank(message = "La región es obligatoria") @Size(max = 100) String region,
            @NotBlank(message = "La comuna es obligatoria") @Size(max = 100) String comuna,
            @Size(max = 250, message = "Las indicaciones no pueden superar 250 caracteres") String indicaciones) {
    }

    // Solo se usan id y cantidad: nombre y precio los pone catalog-service para que no se puedan alterar
    public record Linea(@NotNull(message = "Falta el producto") Long id,
                        @NotNull @Min(value = 1, message = "La cantidad debe ser al menos 1") Integer cantidad) {
    }
}
