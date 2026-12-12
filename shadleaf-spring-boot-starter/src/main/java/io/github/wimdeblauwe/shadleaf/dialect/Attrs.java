package io.github.wimdeblauwe.shadleaf.dialect;

import java.util.AbstractMap;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.jspecify.annotations.Nullable;

/**
 * The attributes of one use of a component that no prop consumed, available in its template as {@code attrs} and
 * copied onto the rendered element by {@code sl:attrs}.
 * <p>
 * It is a map from the attribute's complete name ({@code hx-post}, {@code th:href}) to its literal value, which is
 * {@code null} for a bare attribute such as {@code hx-boost}.
 */
public final class Attrs extends AbstractMap<String, @Nullable String> {

  private static final String EXPRESSION_PREFIX = "th:";

  private final Map<String, @Nullable String> values;

  Attrs(Map<String, @Nullable String> values) {
    this.values = Collections.unmodifiableMap(new LinkedHashMap<>(values));
  }

  @Override
  public Set<Entry<String, @Nullable String>> entrySet() {
    return values.entrySet();
  }

  /**
   * Whether any of the given attributes is there, in either spelling: {@code has('href')} for {@code href} or
   * {@code th:href}.
   * <p>
   * For a template that renders a different element depending on an attribute, e.g. a tab that is a link when it has
   * an {@code href}: {@code th:if="${attrs.has('href')}"}.
   */
  public boolean has(String... names) {
    for (String name : names) {
      if (values.containsKey(name) || values.containsKey(EXPRESSION_PREFIX + name)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns these attributes without the given ones, each in both spellings: {@code without('href')} drops
   * {@code href} and {@code th:href}.
   * <p>
   * For a template that must leave out an attribute in some state, e.g. a disabled anchor that must not be followed:
   * {@code sl:attrs="${props.disabled ? attrs.without('href') : attrs}"}.
   */
  public Attrs without(String... names) {
    Map<String, @Nullable String> remaining = new LinkedHashMap<>(values);
    for (String name : names) {
      remaining.remove(name);
      remaining.remove(EXPRESSION_PREFIX + name);
    }
    return new Attrs(remaining);
  }

  /**
   * Returns these attributes without the ones that make a link do something: {@code href} and every htmx attribute
   * ({@code hx-*}, {@code data-hx-*} and the {@code hx:*} of htmx-spring-boot's dialect), each in both spellings.
   * <p>
   * For a disabled anchor, which must neither be followed nor send an htmx request when clicked:
   * {@code sl:attrs="${props.disabled ? attrs.withoutActions() : attrs}"}.
   */
  public Attrs withoutActions() {
    Map<String, @Nullable String> remaining = new LinkedHashMap<>(values);
    remaining.keySet().removeIf(Attrs::isAction);
    return new Attrs(remaining);
  }

  private static boolean isAction(String name) {
    String plain = name.toLowerCase(Locale.ROOT);
    if (plain.startsWith(EXPRESSION_PREFIX)) {
      plain = plain.substring(EXPRESSION_PREFIX.length());
    }
    return plain.equals("href") || plain.startsWith("hx-") || plain.startsWith("data-hx-") || plain.startsWith("hx:");
  }

  /**
   * Returns these attributes with the given one added, unless it is there already in either spelling.
   * <p>
   * For a template that adds an attribute its parent decides on, before handing the attributes to
   * {@code #slFields.control}: {@code ${slDisabled ? attrs.with('disabled', 'disabled') : attrs}}.
   */
  public Attrs with(String name, @Nullable String value) {
    if (has(name)) {
      return this;
    }
    Map<String, @Nullable String> added = new LinkedHashMap<>(values);
    added.put(name, value);
    return new Attrs(added);
  }

  /**
   * Returns only the given attributes, each in both spellings: {@code only('class')} keeps {@code class} and
   * {@code th:class}.
   * <p>
   * For a template that splits the attributes over two elements, e.g. a select inside a wrapper that takes the
   * classes: {@code sl:attrs="${attrs.only('class', 'classappend')}"} on the wrapper and
   * {@code sl:attrs="${attrs.without('class', 'classappend')}"} on the select.
   */
  public Attrs only(String... names) {
    Map<String, @Nullable String> kept = new LinkedHashMap<>();
    for (String name : names) {
      for (String key : new String[] {name, EXPRESSION_PREFIX + name}) {
        if (values.containsKey(key)) {
          kept.put(key, values.get(key));
        }
      }
    }
    return new Attrs(kept);
  }
}
