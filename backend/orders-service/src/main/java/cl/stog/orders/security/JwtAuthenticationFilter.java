package cl.stog.orders.security;

import java.io.IOException;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Autenticación sin estado: confía en la firma del JWT (rol incluido) y no consulta la base de usuarios. */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    public JwtAuthenticationFilter(JwtService jwt){this.jwt=jwt;}
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header=request.getHeader("Authorization");
        if(header!=null && header.startsWith("Bearer ")) {
            try {
                Claims claims=jwt.claims(header.substring(7));
                String role=claims.get("role",String.class);
                if("access".equals(claims.get("tokenType",String.class)) && role!=null){
                    UsernamePasswordAuthenticationToken auth=new UsernamePasswordAuthenticationToken(claims.getSubject(),null,
                            java.util.List.of(new SimpleGrantedAuthority("ROLE_"+role.toUpperCase())));
                    // El id del usuario (claim "uid") queda en details para asociarlo a la boleta
                    Number uid=claims.get("uid",Number.class);
                    if(uid!=null) auth.setDetails(uid.longValue());
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (RuntimeException ignored) { SecurityContextHolder.clearContext(); }
        }
        chain.doFilter(request,response);
    }
}
