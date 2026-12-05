package cl.stog.auth.service;

import cl.stog.auth.dto.LoginRequest;
import cl.stog.auth.dto.PerfilRequest;
import cl.stog.auth.dto.RegistroRequest;
import cl.stog.auth.dto.SesionResponse;
import cl.stog.auth.model.Usuario;
import cl.stog.auth.repository.UsuarioRepository;
import cl.stog.auth.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder contrasenas;
    private final JwtService jwt;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder contrasenas, JwtService jwt) {
        this.usuarios = usuarios;
        this.contrasenas = contrasenas;
        this.jwt = jwt;
    }

    @Transactional(readOnly = true)
    public SesionResponse iniciarSesion(LoginRequest datos) {
        Usuario usuario = usuarios.findByCorreoIgnoreCase(datos.correo().trim())
                .filter(u -> contrasenas.matches(datos.contrasena(), u.getContrasenaHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas"));
        return sesion(usuario);
    }

    // El registro público siempre crea clientes
    @Transactional
    public SesionResponse registrar(RegistroRequest datos) {
        String correo = datos.correo().trim().toLowerCase();
        if (usuarios.existsByCorreoIgnoreCase(correo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }
        Usuario usuario = new Usuario(correo, contrasenas.encode(datos.contrasena()), "cliente",
                datos.nombre().trim(), datos.apellidos().trim());
        usuario.actualizarDatos(correo, "cliente", datos.nombre().trim(), datos.apellidos().trim(),
                null, datos.edad(), null, null, null, null);
        return sesion(usuarios.save(usuario));
    }

    @Transactional(readOnly = true)
    public SesionResponse renovar(String refreshToken) {
        try {
            Claims claims = jwt.leer(refreshToken);
            if (!jwt.esRenovacion(claims)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de renovación inválido");
            }
            Usuario usuario = usuarios.findByCorreoIgnoreCase(claims.getSubject())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
            return sesion(usuario);
        } catch (JwtException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de renovación expirado o inválido");
        }
    }

    // Cada usuario edita sus propios datos; el rol no se puede cambiar desde aquí
    @Transactional
    public SesionResponse actualizarPerfil(String correoSesion, PerfilRequest datos) {
        Usuario usuario = usuarios.findByCorreoIgnoreCase(correoSesion)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesión inválida"));
        String correo = datos.correo().trim().toLowerCase();
        usuarios.findByCorreoIgnoreCase(correo).filter(otro -> !otro.getId().equals(usuario.getId())).ifPresent(otro -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        });
        usuario.setCorreo(correo);
        usuario.setNombre(datos.nombre().trim());
        usuario.setApellidos(datos.apellidos().trim());
        if (datos.contrasena() != null && !datos.contrasena().isBlank()) {
            usuario.setContrasenaHash(contrasenas.encode(datos.contrasena()));
        }
        return sesion(usuario);
    }

    private SesionResponse sesion(Usuario usuario) {
        return SesionResponse.de(usuario, jwt.emitirAcceso(usuario), jwt.emitirRenovacion(usuario));
    }
}
