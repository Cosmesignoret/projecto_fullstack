package cl.stog.orders.dto;

import java.util.List;
import cl.stog.orders.model.Boleta;

public record BoletaResponse(Long id, String numero, String fecha, Long usuarioId,
                             BoletaRequest.Cliente cliente, BoletaRequest.Direccion direccion,
                             List<Item> items, Long total) {

    public record Item(Long id, String nombre, Long precio, Integer cantidad, Long subtotal, String imagen) {
    }

    public static BoletaResponse de(Boleta b) {
        List<Item> items = b.getDetalles().stream()
                .map(d -> new Item(d.getProductoId(), d.getNombreProducto(), d.getPrecioUnitario(), d.getCantidad(), d.getSubtotal(), d.getImagen()))
                .toList();
        return new BoletaResponse(b.getId(), b.getNumero(), b.getFecha().toString(), b.getUsuarioId(),
                new BoletaRequest.Cliente(b.getClienteNombre(), b.getClienteApellidos(), b.getClienteCorreo()),
                new BoletaRequest.Direccion(b.getCalle(), b.getDepartamento(), b.getRegion(), b.getComuna(), b.getIndicaciones()),
                items, b.getTotal());
    }
}
