package cl.stog.auth.service;

import java.util.List;
import java.util.Set;
import cl.stog.auth.dto.UsuarioRequest;
import cl.stog.auth.dto.UsuarioResponse;
import cl.stog.auth.model.Usuario;
import cl.stog.auth.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsuarioService {

    private static final Set<String> ROLES = Set.of("administrador", "vendedor", "cliente");

    private final UsuarioRepository usuarios;
    private final PasswordEncoder contrasenas;

    public UsuarioService(UsuarioRepository usuarios, PasswordEncoder contrasenas) {
        this.usuarios = usuarios;
        this.contrasenas = contrasenas;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarios.findAllByOrderByIdAsc().stream().map(UsuarioResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioResponse.de(buscar(id));
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest datos) {
        if (datos.contrasena() == null || datos.contrasena().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es obligatoria");
        }
        String correo = datos.correo().trim().toLowerCase();
        if (usuarios.existsByCorreoIgnoreCase(correo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }
        validarRol(datos.rol());
        Usuario usuario = new Usuario(correo, contrasenas.encode(datos.contrasena()), datos.rol(), datos.nombre().trim(), datos.apellidos().trim());
        aplicar(usuario, datos, correo);
        return UsuarioResponse.de(usuarios.save(usuario));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest datos, String correoSesion) {
        Usuario usuario = buscar(id);
        String correo = datos.correo().trim().toLowerCase();
        usuarios.findByCorreoIgnoreCase(correo).filter(otro -> !otro.getId().equals(id)).ifPresent(otro -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        });
        validarRol(datos.rol());
        boolean esUnoMismo = usuario.getCorreo().equalsIgnoreCase(correoSesion);
        if (esUnoMismo && !correo.equalsIgnoreCase(usuario.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Para cambiar tu correo usa la pantalla Mi perfil");
        }
        if (esUnoMismo && !"administrador".equals(datos.rol())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes quitarte el rol administrador mientras tienes la sesión abierta");
        }
        aplicar(usuario, datos, correo);
        if (datos.contrasena() != null && !datos.contrasena().isBlank()) {
            usuario.setContrasenaHash(contrasenas.encode(datos.contrasena()));
        }
        return UsuarioResponse.de(usuario);
    }

    @Transactional
    public void eliminar(Long id, String correoSesion) {
        Usuario usuario = buscar(id);
        if (usuario.getCorreo().equalsIgnoreCase(correoSesion)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propia cuenta");
        }
        usuarios.delete(usuario);
    }

    private void aplicar(Usuario usuario, UsuarioRequest datos, String correo) {
        String run = vacioANulo(datos.run());
        if (run != null && !runValido(run)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El RUN ingresado no es válido");
        }
        Integer edad = datos.edad() == null || datos.edad() == 0 ? null : datos.edad();
        usuario.actualizarDatos(correo, datos.rol(), datos.nombre().trim(), datos.apellidos().trim(),
                run == null ? null : run.toUpperCase(), edad, vacioANulo(datos.calle()), vacioANulo(datos.departamento()),
                vacioANulo(datos.region()), vacioANulo(datos.comuna()));
    }

    private void validarRol(String rol) {
        if (!ROLES.contains(rol)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de usuario inválido");
        }
    }

    // RUN sin puntos ni guion (ej. 19011022K): el dígito verificador se calcula con módulo 11
    static boolean runValido(String run) {
        String limpio = run.trim().toUpperCase();
        if (!limpio.matches("^[0-9]{6,8}[0-9K]$")) {
            return false;
        }
        String cuerpo = limpio.substring(0, limpio.length() - 1);
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = multiplicador < 7 ? multiplicador + 1 : 2;
        }
        int resto = 11 - (suma % 11);
        char esperado = resto == 11 ? '0' : resto == 10 ? 'K' : (char) ('0' + resto);
        return limpio.charAt(limpio.length() - 1) == esperado;
    }

    private String vacioANulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private Usuario buscar(Long id) {
        return usuarios.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }
}
