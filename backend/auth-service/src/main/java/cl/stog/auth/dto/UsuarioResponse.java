package cl.stog.auth.dto;

import cl.stog.auth.model.Usuario;

// Nunca incluye la contraseña. Los campos vacíos van como "" porque así los espera el formulario del frontend
public record UsuarioResponse(Long id, String run, String nombre, String apellidos, String correo, String rol,
                              Integer edad, String calle, String departamento, String region, String comuna) {
    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), texto(u.getRun()), u.getNombre(), u.getApellidos(), u.getCorreo(), u.getRol(),
                u.getEdad() == null ? 0 : u.getEdad(), texto(u.getCalle()), texto(u.getDepartamento()),
                texto(u.getRegion()), texto(u.getComuna()));
    }

    private static String texto(String valor) {
        return valor == null ? "" : valor;
    }
}
