package cl.stog.catalog.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductoRequest(
        @NotBlank(message = "El código es obligatorio")
        @Size(min = 3, max = 100, message = "El código debe tener al menos 3 caracteres")
        String codigo,
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        String nombre,
        @Size(max = 500, message = "La descripción no puede superar 500 caracteres")
        String descripcion,
        @NotNull(message = "El precio es obligatorio")
        @Min(value = 1, message = "El precio debe ser mayor a 0")
        Long precio,
        @NotNull(message = "El stock es obligatorio")
        @Min(value = 0, message = "El stock no puede ser negativo")
        Integer stock,
        @Min(value = 0, message = "El stock crítico no puede ser negativo")
        Integer stockCritico,
        @NotBlank(message = "La categoría es obligatoria")
        String categoria,
        @Size(max = 255, message = "La ruta de la imagen es demasiado larga")
        String imagen,
        Boolean enOferta,
        Long precioOferta) {
}
