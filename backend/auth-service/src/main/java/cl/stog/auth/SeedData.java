package cl.stog.auth;

import cl.stog.auth.model.Usuario;
import cl.stog.auth.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedData {

    @Bean
    CommandLineRunner cargarUsuarios(UsuarioRepository usuarios, PasswordEncoder contrasenas) {
        return args -> {
            if (usuarios.existsByCorreoIgnoreCase("jperez@duoc.cl")) {
                return;
            }
            usuarios.save(usuario("jperez@duoc.cl", contrasenas.encode("admin123"), "administrador", "Juan", "Perez Gonzalez",
                    "190110222", "Av. Principal 123", null, "Santiago"));
            usuarios.save(usuario("erwin.aguileras@profesor.duoc.cl", contrasenas.encode("vendedor123"), "vendedor", "Erwin", "Aguilera Segura",
                    "18456789K", "Av. España 456", null, "Providencia"));
            usuarios.save(usuario("carlos.edut@gmail.com", contrasenas.encode("cliente123"), "cliente", "Carlos Eduardo", "Torres",
                    "201234565", "Calle Los Olmos 789", "603", "Ñuñoa"));
        };
    }

    private Usuario usuario(String correo, String hash, String rol, String nombre, String apellidos,
                            String run, String calle, String departamento, String comuna) {
        Usuario u = new Usuario(correo, hash, rol, nombre, apellidos);
        u.actualizarDatos(correo, rol, nombre, apellidos, run, null, calle, departamento, "Región Metropolitana de Santiago", comuna);
        return u;
    }
}
