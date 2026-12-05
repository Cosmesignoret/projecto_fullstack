package cl.stog.catalog.service;

import java.util.List;
import cl.stog.catalog.dto.ProductoRequest;
import cl.stog.catalog.dto.ProductoResponse;
import cl.stog.catalog.model.Categoria;
import cl.stog.catalog.model.Producto;
import cl.stog.catalog.repository.CategoriaRepository;
import cl.stog.catalog.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductoService {

    private final ProductoRepository productos;
    private final CategoriaRepository categorias;

    public ProductoService(ProductoRepository productos, CategoriaRepository categorias) {
        this.productos = productos;
        this.categorias = categorias;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar() {
        return productos.findAllByOrderByIdAsc().stream().map(ProductoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoResponse.de(buscar(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest datos) {
        String codigo = datos.codigo().trim();
        if (productos.existsByCodigoIgnoreCase(codigo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con ese código");
        }
        Producto producto = new Producto(codigo, datos.nombre().trim(), categoriaPorNombre(datos.categoria()));
        aplicar(producto, datos);
        return ProductoResponse.de(productos.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest datos) {
        Producto producto = buscar(id);
        String codigo = datos.codigo().trim();
        if (productos.existsByCodigoIgnoreCaseAndIdNot(codigo, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con ese código");
        }
        producto.setCodigo(codigo);
        producto.setNombre(datos.nombre().trim());
        producto.setCategoria(categoriaPorNombre(datos.categoria()));
        aplicar(producto, datos);
        return ProductoResponse.de(producto);
    }

    @Transactional
    public void eliminar(Long id) {
        productos.delete(buscar(id));
    }

    private void aplicar(Producto producto, ProductoRequest datos) {
        boolean enOferta = Boolean.TRUE.equals(datos.enOferta());
        if (enOferta && (datos.precioOferta() == null || datos.precioOferta() < 1 || datos.precioOferta() >= datos.precio())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El precio de oferta debe ser positivo y menor al precio normal");
        }
        String descripcion = datos.descripcion() == null ? "" : datos.descripcion().trim();
        producto.setDescripcion(descripcion.isEmpty() ? null : descripcion);
        producto.setPrecio(datos.precio());
        producto.setStock(datos.stock());
        producto.setStockCritico(datos.stockCritico());
        producto.setImagen(datos.imagen());
        producto.setEnOferta(enOferta);
        producto.setPrecioOferta(enOferta ? datos.precioOferta() : null);
    }

    private Categoria categoriaPorNombre(String nombre) {
        return categorias.findByNombreIgnoreCase(nombre.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría seleccionada no existe"));
    }

    private Producto buscar(Long id) {
        return productos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }
}
