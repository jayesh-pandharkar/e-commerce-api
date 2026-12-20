# Stage 1: Build the Spring Boot JAR with Maven wrapper and JDK 25
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

# Copy Maven wrapper and pom first for better layer caching
COPY mvnw mvnw.cmd pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copy backend source and package without running tests
COPY src src
RUN ./mvnw package -DskipTests -B

# Stage 2: Minimal JRE 25 runtime image
FROM eclipse-temurin:25-jre
WORKDIR /app

# Run as non-root user
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
COPY --from=build /app/target/*.jar app.jar
RUN chown appuser:appgroup app.jar
USER appuser

# Conservative JVM settings for a 512 MB RAM container (e.g., Render Free):
# - MaxRAMPercentage=55.0 (~280 MB max heap) leaves headroom for Metaspace,
#   code cache, thread stacks, direct buffers, and OS overhead.
# - UseSerialGC minimizes GC memory overhead on small single-vCPU containers.
# - MaxMetaspaceSize=112m caps class metadata growth.
# - ExitOnOutOfMemoryError fails fast rather than hanging in a degraded state.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=55.0 -XX:MaxMetaspaceSize=112m -XX:+UseSerialGC -XX:+ExitOnOutOfMemoryError"

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
