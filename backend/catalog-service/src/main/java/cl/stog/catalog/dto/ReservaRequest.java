package cl.stog.catalog.dto;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record ReservaRequest(@NotEmpty(message = "La compra debe incluir productos") List<@Valid Linea> items) {
    public record Linea(@NotNull Long id, @NotNull @Min(value = 1, message = "La cantidad debe ser al menos 1") Integer cantidad) {
    }
}
