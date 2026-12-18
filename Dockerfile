FROM eclipse-temurin:17-jdk-jammy AS build

WORKDIR /workspace/backend

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p lib \
    && curl -fsSL https://repo.maven.apache.org/maven2/com/mysql/mysql-connector-j/8.4.0/mysql-connector-j-8.4.0.jar \
        -o lib/mysql-connector-j-8.4.0.jar \
    && curl -fsSL https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.11.0/gson-2.11.0.jar \
        -o lib/gson-2.11.0.jar

COPY backend/src/main/java/ ./src/main/java/

RUN mkdir -p build/classes \
    && find src/main/java -name '*.java' -print0 \
        | xargs -0 javac --release 17 \
            -cp "lib/mysql-connector-j-8.4.0.jar:lib/gson-2.11.0.jar" \
            -d build/classes

FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

COPY --from=build /workspace/backend/build/classes ./build/classes
COPY --from=build /workspace/backend/lib/mysql-connector-j-8.4.0.jar ./lib/
COPY --from=build /workspace/backend/lib/gson-2.11.0.jar ./lib/

EXPOSE 8080

CMD ["java", "-cp", "build/classes:lib/mysql-connector-j-8.4.0.jar:lib/gson-2.11.0.jar", "prepwise.Main"]
