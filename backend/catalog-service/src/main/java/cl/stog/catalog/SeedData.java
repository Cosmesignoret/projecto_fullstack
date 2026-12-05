package cl.stog.catalog;

import cl.stog.catalog.model.Categoria;
import cl.stog.catalog.model.Producto;
import cl.stog.catalog.repository.CategoriaRepository;
import cl.stog.catalog.repository.ProductoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SeedData {

    @Bean
    CommandLineRunner cargarCatalogo(CategoriaRepository categorias, ProductoRepository productos) {
        return args -> {
            if (categorias.count() > 0) {
                return;
            }
            Categoria accion = categorias.save(new Categoria("Acción", "Shooters y juegos de combate rápido."));
            Categoria mundoAbierto = categorias.save(new Categoria("Mundo Abierto", "Ciudades y mapas enormes para explorar libremente."));
            Categoria aventura = categorias.save(new Categoria("Aventura", "Historias narrativas donde tus decisiones importan."));
            Categoria casino = categorias.save(new Categoria("Casino", "Juegos de apuestas y partidas para compartir con amigos."));

            productos.save(producto("PRD-001", "GTA VI", "Videojuego en línea y de mundo abierto.", 89990L, 25, 5, mundoAbierto, "/img/gta.webp", 71990L));
            productos.save(producto("PRD-002", "Doom", "Acción rápida en primera persona con combates intensos.", 19990L, 40, 8, accion, "/img/doom.webp", 13990L));
            productos.save(producto("PRD-003", "Gamble Whit Your Friends", "Videojuego de casino para partidas casuales.", 4990L, 100, 20, casino, "/img/gwf.jpg", 4240L));
            productos.save(producto("PRD-004", "Detroit: Become Human", "Juego narrativo con múltiples finales.", 29990L, 4, 6, aventura, "/img/bh.jpg", 22490L));
        };
    }

    private Producto producto(String codigo, String nombre, String descripcion, long precio, int stock, int stockCritico,
                              Categoria categoria, String imagen, long precioOferta) {
        Producto p = new Producto(codigo, nombre, categoria);
        p.setDescripcion(descripcion);
        p.setPrecio(precio);
        p.setStock(stock);
        p.setStockCritico(stockCritico);
        p.setImagen(imagen);
        p.setEnOferta(true);
        p.setPrecioOferta(precioOferta);
        return p;
    }
}
