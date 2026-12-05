package cl.stog.catalog.service;

import java.util.List;
import cl.stog.catalog.dto.CategoriaRequest;
import cl.stog.catalog.dto.CategoriaResponse;
import cl.stog.catalog.model.Categoria;
import cl.stog.catalog.repository.CategoriaRepository;
import cl.stog.catalog.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategoriaService {

    private final CategoriaRepository categorias;
    private final ProductoRepository productos;

    public CategoriaService(CategoriaRepository categorias, ProductoRepository productos) {
        this.categorias = categorias;
        this.productos = productos;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categorias.findAllByOrderByIdAsc().stream().map(CategoriaResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return CategoriaResponse.de(buscar(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest datos) {
        String nombre = datos.nombre().trim();
        if (categorias.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoría con ese nombre");
        }
        return CategoriaResponse.de(categorias.save(new Categoria(nombre, limpiar(datos.descripcion()))));
    }

    // Los productos apuntan a la categoría por su id, así que un cambio de nombre se ve en todos sin tocarlos
    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest datos) {
        Categoria categoria = buscar(id);
        String nombre = datos.nombre().trim();
        if (categorias.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoría con ese nombre");
        }
        categoria.setNombre(nombre);
        categoria.setDescripcion(limpiar(datos.descripcion()));
        return CategoriaResponse.de(categoria);
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria categoria = buscar(id);
        if (productos.existsByCategoriaId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No se puede eliminar una categoría que tiene productos asociados");
        }
        categorias.delete(categoria);
    }

    private Categoria buscar(Long id) {
        return categorias.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));
    }

    private String limpiar(String texto) {
        return texto == null ? null : texto.trim();
    }
}
