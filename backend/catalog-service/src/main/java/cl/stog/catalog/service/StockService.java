package cl.stog.catalog.service;

import java.util.ArrayList;
import java.util.List;
import cl.stog.catalog.dto.ReservaRequest;
import cl.stog.catalog.dto.ReservaResponse;
import cl.stog.catalog.model.Producto;
import cl.stog.catalog.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StockService {

    private final ProductoRepository productos;

    public StockService(ProductoRepository productos) {
        this.productos = productos;
    }

    // Todo o nada: si una línea no tiene stock, la transacción se revierte y no se descuenta nada
    @Transactional
    public ReservaResponse reservar(ReservaRequest solicitud) {
        List<ReservaResponse.Item> items = new ArrayList<>();
        long total = 0;
        for (ReservaRequest.Linea linea : solicitud.items()) {
            Producto producto = productos.bloquearPorId(linea.id())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
            if (linea.cantidad() > producto.getStock()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuficiente para " + producto.getNombre());
            }
            producto.setStock(producto.getStock() - linea.cantidad());
            long precio = producto.precioVigente();
            total = Math.addExact(total, Math.multiplyExact(precio, linea.cantidad()));
            items.add(new ReservaResponse.Item(producto.getId(), producto.getNombre(), precio, linea.cantidad(), producto.getImagen()));
        }
        return new ReservaResponse(items, total);
    }

    // Compensación: devuelve el stock si la boleta no se pudo guardar
    @Transactional
    public void liberar(ReservaRequest solicitud) {
        for (ReservaRequest.Linea linea : solicitud.items()) {
            productos.bloquearPorId(linea.id()).ifPresent(p -> p.setStock(p.getStock() + linea.cantidad()));
        }
    }
}
