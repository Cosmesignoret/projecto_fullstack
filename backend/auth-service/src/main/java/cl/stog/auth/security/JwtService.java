package cl.stog.auth.security;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import cl.stog.auth.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey clave;
    private final long duracionMs;

    public JwtService(@Value("${stog.jwt.secret}") String secreto, @Value("${stog.jwt.expiration-ms}") long duracionMs) {
        this.clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        this.duracionMs = duracionMs;
    }

    // Token de acceso (1 hora): lleva el rol y el id para que los otros servicios no consulten esta base
    public String emitirAcceso(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder().subject(usuario.getCorreo())
                .claim("role", usuario.getRol()).claim("uid", usuario.getId()).claim("tokenType", "access")
                .issuedAt(Date.from(ahora)).expiration(Date.from(ahora.plusMillis(duracionMs)))
                .signWith(clave).compact();
    }

    // Token de renovación (7 días): solo sirve para pedir un token de acceso nuevo
    public String emitirRenovacion(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder().subject(usuario.getCorreo()).claim("tokenType", "refresh")
                .issuedAt(Date.from(ahora)).expiration(Date.from(ahora.plusSeconds(7 * 24 * 60 * 60)))
                .signWith(clave).compact();
    }

    public Claims leer(String token) {
        return Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
    }

    public boolean esRenovacion(Claims claims) {
        return "refresh".equals(claims.get("tokenType", String.class));
    }
}
