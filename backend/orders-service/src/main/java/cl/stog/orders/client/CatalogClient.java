package cl.stog.orders.client;

import java.util.List;
import cl.stog.orders.dto.BoletaRequest;
import cl.stog.orders.dto.ReservaRequest;
import cl.stog.orders.dto.ReservaResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

/** Cliente REST hacia catalog-service (comunicación entre microservicios). */
@Component
public class CatalogClient {

    private final RestClient http;
    private final ObjectMapper mapper;

    public CatalogClient(@Value("${stog.catalog.url}") String url, @Value("${stog.internal-key}") String claveInterna, ObjectMapper mapper) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(10000);
        this.http = RestClient.builder().baseUrl(url).requestFactory(factory).defaultHeader("X-Internal-Key", claveInterna).build();
        this.mapper = mapper;
    }

    /** Descuenta stock y devuelve las líneas con el precio vigente y el total calculado por el catálogo. */
    public ReservaResponse reservar(List<BoletaRequest.Linea> lineas) {
        try {
            return http.post().uri("/api/v1/internal/stock/reserve").contentType(MediaType.APPLICATION_JSON)
                    .body(new ReservaRequest(lineas)).retrieve().body(ReservaResponse.class);
        } catch (RestClientResponseException ex) {
            throw traducir(ex);
        } catch (ResourceAccessException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El servicio de catálogo no está disponible", ex);
        }
    }

    /** Devuelve el stock reservado si la boleta no se pudo guardar. */
    public void liberar(List<BoletaRequest.Linea> lineas) {
        try {
            http.post().uri("/api/v1/internal/stock/release").contentType(MediaType.APPLICATION_JSON)
                    .body(new ReservaRequest(lineas)).retrieve().toBodilessEntity();
        } catch (RuntimeException ignorada) {
            // Si la compensación falla no se puede hacer más: el error original ya se informa al cliente
        }
    }

    // Reenvía al frontend el mismo código y mensaje que respondió catalog-service (ej. 409 sin stock)
    private ResponseStatusException traducir(RestClientResponseException ex) {
        String mensaje = "Error en el servicio de catálogo";
        try {
            String texto = ex.getResponseBodyAsString();
            if (texto != null && !texto.isBlank()) {
                String m = mapper.readTree(texto).path("message").asText("");
                if (!m.isBlank()) mensaje = m;
            }
        } catch (Exception ignorada) {
            // el cuerpo no era JSON: se usa el mensaje genérico
        }
        return new ResponseStatusException(HttpStatus.valueOf(ex.getStatusCode().value()), mensaje, ex);
    }
}
