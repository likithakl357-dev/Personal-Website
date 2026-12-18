package dev.likith.portfolio;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc
class PortfolioControllerTest {
 @Autowired MockMvc mvc;
 @Test void health() throws Exception {mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.version").value("5.5.0")).andExpect(jsonPath("$.projects").value(17));}
 @Test void list() throws Exception {mvc.perform(get("/api/projects")).andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value("freshnest")).andExpect(jsonPath("$[0].image.src").value("images/freshnest-login.webp"));}
 @Test void details() throws Exception {mvc.perform(get("/api/projects/fall-detection")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("AI Fall Detection V2"));}
 @Test void missing() throws Exception {mvc.perform(get("/api/projects/nonexistent")).andExpect(status().isNotFound());}
 @Test void homepage() throws Exception {mvc.perform(get("/")).andExpect(status().isOk());}
}
