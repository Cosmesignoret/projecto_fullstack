package cl.stog.auth.dto;

import cl.stog.auth.model.Usuario;

public record SesionResponse(String token, String refreshToken, String tokenType, UsuarioSesion user) {

    public record UsuarioSesion(Long id, String correo, String nombre, String apellidos, String rol) {
    }

    public static SesionResponse de(Usuario u, String token, String refreshToken) {
        return new SesionResponse(token, refreshToken, "Bearer",
                new UsuarioSesion(u.getId(), u.getCorreo(), u.getNombre(), u.getApellidos(), u.getRol()));
    }
}
