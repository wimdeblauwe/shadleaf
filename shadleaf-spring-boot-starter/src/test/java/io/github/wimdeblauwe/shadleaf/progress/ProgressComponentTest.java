package io.github.wimdeblauwe.shadleaf.progress;

import static io.github.wimdeblauwe.shadleaf.test.ShadleafAssertions.assertThat;
import static io.github.wimdeblauwe.shadleaf.test.ShadleafAssertions.assertThatRenderFailure;

import io.github.wimdeblauwe.shadleaf.test.ComponentRenderTester;
import io.github.wimdeblauwe.shadleaf.test.Rendered;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ProgressComponentTest {

  private final ComponentRenderTester tester = ComponentRenderTester.create();

  @Test
  void isANativeProgressOutOf100() {
    Rendered rendered = tester.render("<sl:progress value=\"33\" aria-label=\"Upload\"/>");

    assertThat(rendered).hasNoLeakedMarkup();
    assertThat(rendered).root()
        .hasTag("progress")
        .hasClassName("progress")
        .hasAttribute("value", "33")
        .hasAttribute("max", "100")
        .hasAttribute("aria-label", "Upload");
  }

  @Test
  void ownMaxReplacesTheDefault() {
    assertThat(tester.render("<sl:progress value=\"3\" max=\"8\" aria-label=\"Steps\"/>")).root()
        .hasAttribute("max", "8");
    assertThat(tester.render("<sl:progress th:value=\"${done}\" th:max=\"${total}\" aria-label=\"Steps\"/>",
        Map.of("done", 3, "total", 8))).root()
        .hasAttribute("value", "3")
        .hasAttribute("max", "8");
  }

  @Test
  void withoutValueItIsIndeterminate() {
    Map<String, Object> variables = new HashMap<>();
    variables.put("done", null);

    assertThat(tester.render("<sl:progress aria-label=\"Upload\"/>")).root().hasNoAttribute("value");
    assertThat(tester.render("<sl:progress th:attr=\"value=${done}\" aria-label=\"Upload\"/>", variables)).root()
        .hasNoAttribute("value");
  }

  @Test
  void thAttrSetsAValue() {
    assertThat(tester.render("<sl:progress th:attr=\"value=${done}\" aria-label=\"Upload\"/>", Map.of("done", 40)))
        .root()
        .hasAttribute("value", "40")
        .hasAttribute("max", "100");
  }

  @Test
  void otherAttributesPassThrough() {
    assertThat(tester.render(
        "<sl:progress value=\"50\" aria-labelledby=\"upload-label\" id=\"upload\" class=\"app-progress\"/>")).root()
        .hasAttribute("id", "upload")
        .hasAttribute("aria-labelledby", "upload-label")
        .hasClass("progress", "app-progress");
  }

  @Test
  void needsAnAccessibleName() {
    assertThatRenderFailure(() -> tester.render("<sl:progress value=\"33\"/>"))
        .hasMessageContaining("<sl:progress> needs an accessible name");
  }
}
