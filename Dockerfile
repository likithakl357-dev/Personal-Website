FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B clean package
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/likith-portfolio-5.5.0.jar app.jar
RUN groupadd -r portfolio && useradd -r -g portfolio portfolio
USER portfolio
ENV PORT=10000
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "app.jar"]
