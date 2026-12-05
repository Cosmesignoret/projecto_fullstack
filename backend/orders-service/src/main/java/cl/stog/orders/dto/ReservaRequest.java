package cl.stog.orders.dto;

import java.util.List;

// Mismo formato que espera catalog-service en /api/v1/internal/stock/reserve
public record ReservaRequest(List<BoletaRequest.Linea> items) {
}
