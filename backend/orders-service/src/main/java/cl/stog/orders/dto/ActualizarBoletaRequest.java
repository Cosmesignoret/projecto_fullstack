package cl.stog.orders.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

// Al editar una boleta solo se corrigen los datos del cliente y la dirección; los productos no cambian
public record ActualizarBoletaRequest(
        @NotNull(message = "Faltan los datos del cliente") @Valid BoletaRequest.Cliente cliente,
        @NotNull(message = "Falta la dirección de entrega") @Valid BoletaRequest.Direccion direccion) {
}
