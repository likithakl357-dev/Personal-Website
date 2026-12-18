package dev.likith.portfolio;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.util.*;
@RestController
@RequestMapping("/api")
public class PortfolioController {
    private final List<Map<String, Object>> projects;
    public PortfolioController(ObjectMapper mapper) throws IOException {
        try (var in = new ClassPathResource("static/data/projects.json").getInputStream()) {
            projects = List.copyOf(mapper.readValue(in, new TypeReference<List<Map<String,Object>>>() {}));
        }
    }
    @GetMapping("/health") public Map<String, Object> health() {
        return Map.of("status", "ok", "application", "Likith Charan Portfolio", "version", "5.5.0", "projects", projects.size());
    }
    @GetMapping("/projects") public List<Map<String,Object>> projects() { return projects; }
    @GetMapping("/projects/{id}") public ResponseEntity<Map<String,Object>> project(@PathVariable("id") String id) {
        return projects.stream().filter(p -> id.equals(p.get("id"))).findFirst().map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
