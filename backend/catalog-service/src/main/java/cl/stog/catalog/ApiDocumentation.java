package cl.stog.catalog;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ApiDocumentation {
    @Bean OpenAPI stogOpenApi(){return new OpenAPI().info(new Info().title("Stog Catalog Service").version("v1").description("Microservicio de catálogo: productos y categorías. Incluye endpoints internos de reserva de stock usados por el servicio de órdenes."))
        .components(new Components().addSecuritySchemes("bearerAuth",new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));}
}
