package cl.stog.catalog.dto;

import cl.stog.catalog.model.Producto;

// "categoria" va con el nombre (lo usa el frontend para filtrar) y "categoriaId" con la llave foránea
public record ProductoResponse(Long id, String codigo, String nombre, String descripcion, Long precio,
                               Integer stock, Integer stockCritico, Long categoriaId, String categoria,
                               String imagen, boolean enOferta, Long precioOferta) {
    public static ProductoResponse de(Producto p) {
        return new ProductoResponse(p.getId(), p.getCodigo(), p.getNombre(), p.getDescripcion(), p.getPrecio(),
                p.getStock(), p.getStockCritico(), p.getCategoria().getId(), p.getCategoria().getNombre(),
                p.getImagen(), p.isEnOferta(), p.getPrecioOferta());
    }
}
