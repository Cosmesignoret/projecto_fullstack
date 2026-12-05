package cl.stog.auth.dto;

// Reglas compartidas por los DTO (las mismas que valida el frontend)
public final class Reglas {
    public static final String CORREO_PERMITIDO = "(?i)^[^@\\s]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$";
    public static final String MENSAJE_CORREO = "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com";

    private Reglas() {
    }
}
