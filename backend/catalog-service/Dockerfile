# ---------- Etapa 1: compilar con Maven ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B clean package -DskipTests

# ---------- Etapa 2: imagen liviana de ejecución ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --create-home stog && mkdir -p /app/data && chown -R stog /app
COPY --from=build /app/target/*.jar app.jar
USER stog
ENTRYPOINT ["java", "-jar", "app.jar"]
