package cl.stog.orders.service;

import java.time.Instant;
import java.util.List;
import cl.stog.orders.client.CatalogClient;
import cl.stog.orders.dto.ActualizarBoletaRequest;
import cl.stog.orders.dto.BoletaRequest;
import cl.stog.orders.dto.BoletaResponse;
import cl.stog.orders.dto.ReservaResponse;
import cl.stog.orders.model.Boleta;
import cl.stog.orders.model.DetalleBoleta;
import cl.stog.orders.repository.BoletaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BoletaService {

    private final BoletaRepository boletas;
    private final CatalogClient catalogo;
    private final TransactionTemplate transaccion;

    public BoletaService(BoletaRepository boletas, CatalogClient catalogo, TransactionTemplate transaccion) {
        this.boletas = boletas;
        this.catalogo = catalogo;
        this.transaccion = transaccion;
    }

    @Transactional(readOnly = true)
    public List<BoletaResponse> listar() {
        return boletas.findAllByOrderByIdAsc().stream().map(BoletaResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public BoletaResponse obtener(Long id) {
        return BoletaResponse.de(buscar(id));
    }

    /**
     * 1) catalog-service descuenta stock y devuelve precios y total.
     * 2) Se guarda la boleta con sus detalles en una transacción.
     * 3) Si el guardado falla, se devuelve el stock (compensación).
     */
    public BoletaResponse crear(BoletaRequest datos, Long usuarioId) {
        ReservaResponse reserva = catalogo.reservar(datos.items());
        try {
            Boleta guardada = transaccion.execute(estado -> {
                Boleta boleta = new Boleta(Instant.now(), usuarioId);
                aplicarCliente(boleta, datos.cliente(), datos.direccion());
                for (ReservaResponse.Item item : reserva.items()) {
                    boleta.agregarDetalle(new DetalleBoleta(item.id(), item.nombre(), item.precio(), item.cantidad(), item.imagen()));
                }
                boleta.setTotal(reserva.total());
                Boleta nueva = boletas.save(boleta);
                nueva.setNumero("ST-ORD-" + (1000 + nueva.getId()));
                return nueva;
            });
            return BoletaResponse.de(guardada);
        } catch (RuntimeException ex) {
            catalogo.liberar(datos.items());
            throw ex;
        }
    }

    @Transactional
    public BoletaResponse actualizar(Long id, ActualizarBoletaRequest datos) {
        Boleta boleta = buscar(id);
        aplicarCliente(boleta, datos.cliente(), datos.direccion());
        return BoletaResponse.de(boleta);
    }

    @Transactional
    public void eliminar(Long id) {
        boletas.delete(buscar(id));
    }

    private void aplicarCliente(Boleta boleta, BoletaRequest.Cliente cliente, BoletaRequest.Direccion direccion) {
        boleta.asignarCliente(cliente.nombre().trim(), cliente.apellidos().trim(), cliente.correo().trim().toLowerCase());
        boleta.asignarDireccion(direccion.calle().trim(), vacioANulo(direccion.departamento()), direccion.region(),
                direccion.comuna(), vacioANulo(direccion.indicaciones()));
    }

    private String vacioANulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private Boleta buscar(Long id) {
        return boletas.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Boleta no encontrada"));
    }
}
