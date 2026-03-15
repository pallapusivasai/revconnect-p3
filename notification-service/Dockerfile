# ── Stage 1: Build ─────────────────────────
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /build

# copy entire project (parent + modules)
COPY . .

# build only this module without compiling stale test sources
RUN mvn -pl notification-service -am clean package -Dmaven.test.skip=true

# ── Stage 2: Runtime ───────────────────────
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN apk add --no-cache curl

RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && mkdir -p /app/logs /app/data \
    && chown -R appuser:appgroup /app
USER appuser

COPY --from=builder /build/notification-service/target/*.jar app.jar

EXPOSE 8085

ENTRYPOINT ["java","-jar","app.jar"]
