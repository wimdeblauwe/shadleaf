package io.github.wimdeblauwe.shadleaf.component;

import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What the engine knows about a component: its name and, when the template declares a {@code <sl:props>} block, its
 * props.
 * <p>
 * A component without a {@code <sl:props>} block is <em>undeclared</em>: it receives every attribute in the raw
 * {@code attrs} map and nothing is validated.
 *
 * @param name               the component name, e.g. {@code button} for {@code <sl:button>}
 * @param declared           whether the template has a {@code <sl:props>} block
 * @param props              the declared props by name, in declaration order
 * @param accessibleNameRule when an accessible name is required, or {@code null} when it never is
 * @param description        what the component is, from {@code <sl:description>}; empty when there is none. Inline
 *                           code is written as markdown backticks.
 * @param source             where the definition was read from, for error messages
 * @param renders            the native elements the template writes its pass-through attributes onto, from
 *                           {@code <sl:renders elements="...">}; empty when it declares none
 */
public record ComponentDefinition(String name, boolean declared, Map<String, PropDefinition> props,
                                  @Nullable AccessibleNameRule accessibleNameRule, String description,
                                  String source, List<String> renders) {

  public ComponentDefinition {
    props = Collections.unmodifiableMap(new LinkedHashMap<>(props));
    renders = List.copyOf(renders);
  }

  public static ComponentDefinition undeclared(String name, String source) {
    return new ComponentDefinition(name, false, Map.of(), null, "", source, List.of());
  }

  public static ComponentDefinition declared(String name, Collection<PropDefinition> props,
      @Nullable AccessibleNameRule accessibleNameRule, String source) {
    return declared(name, "", props, accessibleNameRule, source);
  }

  public static ComponentDefinition declared(String name, String description, Collection<PropDefinition> props,
      @Nullable AccessibleNameRule accessibleNameRule, String source) {
    return declared(name, description, props, accessibleNameRule, source, List.of());
  }

  public static ComponentDefinition declared(String name, String description, Collection<PropDefinition> props,
      @Nullable AccessibleNameRule accessibleNameRule, String source, List<String> renders) {
    Map<String, PropDefinition> byName = new LinkedHashMap<>();
    for (PropDefinition prop : props) {
      byName.put(prop.name(), prop);
    }
    return new ComponentDefinition(name, true, byName, accessibleNameRule, description, source, renders);
  }

  public @Nullable PropDefinition prop(String name) {
    return props.get(name);
  }
}
