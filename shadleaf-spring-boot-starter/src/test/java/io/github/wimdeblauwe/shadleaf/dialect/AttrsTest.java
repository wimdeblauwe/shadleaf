package io.github.wimdeblauwe.shadleaf.dialect;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

class AttrsTest {

  @Test
  void withoutActionsDropsHrefAndEveryHtmxAttribute() {
    Map<String, String> values = new LinkedHashMap<>();
    values.put("href", "/a");
    values.put("th:href", "@{/a}");
    values.put("hx-get", "/a");
    values.put("th:hx-post", "@{/a}");
    values.put("data-hx-target", "#main");
    values.put("hx:get", "@{/a}");
    values.put("hx-on:click", "go()");
    values.put("data-id", "1");
    values.put("aria-label", "Edit");

    assertThat(new Attrs(values).withoutActions()).containsOnlyKeys("data-id", "aria-label");
  }
}
