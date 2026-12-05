package cl.stog.orders.repository;

import java.util.List;
import cl.stog.orders.model.Boleta;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BoletaRepository extends JpaRepository<Boleta, Long> {
    // Trae los detalles en la misma consulta (evita una consulta extra por boleta)
    @EntityGraph(attributePaths = "detalles")
    List<Boleta> findAllByOrderByIdAsc();
}
