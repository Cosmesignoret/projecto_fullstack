package cl.stog.catalog.dto;

import java.util.List;

public record ReservaResponse(List<Item> items, long total) {
    public record Item(Long id, String nombre, long precio, int cantidad, String imagen) {
    }
}
