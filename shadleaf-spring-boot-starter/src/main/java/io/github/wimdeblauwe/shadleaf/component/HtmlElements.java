package io.github.wimdeblauwe.shadleaf.component;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.jspecify.annotations.Nullable;

/**
 * The native HTML elements a component can declare with {@code <sl:renders elements="...">}, each with the attributes
 * that belong to that element alone. The global attributes ({@code id}, {@code class}, {@code title}, {@code aria-*},
 * {@code data-*}, ...) are not listed: an IDE accepts those on every element already.
 * <p>
 * The lists follow the HTML Living Standard. An element that is missing here fails the {@code <sl:props>} block that
 * names it, so a typo cannot silently drop the attributes; add the element when a component needs it.
 */
public final class HtmlElements {

  /**
   * @param name    the attribute name
   * @param booleanAttribute whether it is a boolean attribute (present or absent, without a value)
   */
  public record Attribute(String name, boolean booleanAttribute) {
  }

  private static final Map<String, List<Attribute>> ELEMENTS = elements();

  private HtmlElements() {
  }

  /** Whether {@code element} is known; its attribute list may be empty. */
  public static boolean isKnown(String element) {
    return ELEMENTS.containsKey(element);
  }

  /** The element's own attributes, in the order of the HTML standard; {@code null} for an unknown element. */
  public static @Nullable List<Attribute> attributes(String element) {
    return ELEMENTS.get(element);
  }

  public static Set<String> names() {
    return ELEMENTS.keySet();
  }

  private static Map<String, List<Attribute>> elements() {
    Map<String, List<Attribute>> elements = new LinkedHashMap<>();
    elements.put("a", plainAll("href", "target", "download", "ping", "rel", "hreflang", "type", "referrerpolicy"));
    elements.put("button", List.of(
        bool("disabled"), plain("form"), plain("formaction"), plain("formenctype"), plain("formmethod"),
        bool("formnovalidate"), plain("formtarget"), plain("name"), plain("command"), plain("commandfor"),
        plain("popovertarget"), plain("popovertargetaction"), plain("type"), plain("value")));
    elements.put("details", List.of(bool("open"), plain("name")));
    elements.put("dialog", List.of(bool("open"), plain("closedby")));
    elements.put("fieldset", List.of(bool("disabled"), plain("form"), plain("name")));
    elements.put("form", List.of(
        plain("accept-charset"), plain("action"), plain("autocomplete"), plain("enctype"), plain("method"),
        plain("name"), bool("novalidate"), plain("target"), plain("rel")));
    elements.put("img", List.of(
        plain("alt"), plain("src"), plain("srcset"), plain("sizes"), plain("crossorigin"), plain("usemap"),
        bool("ismap"), plain("width"), plain("height"), plain("referrerpolicy"), plain("decoding"), plain("loading"),
        plain("fetchpriority")));
    elements.put("input", List.of(
        plain("accept"), plain("alt"), plain("autocomplete"), bool("checked"), plain("dirname"), bool("disabled"),
        plain("form"), plain("formaction"), plain("formenctype"), plain("formmethod"), bool("formnovalidate"),
        plain("formtarget"), plain("height"), plain("list"), plain("max"), plain("maxlength"), plain("min"),
        plain("minlength"), bool("multiple"), plain("name"), plain("pattern"), plain("placeholder"),
        plain("popovertarget"), plain("popovertargetaction"), bool("readonly"), bool("required"), plain("size"),
        plain("src"), plain("step"), plain("type"), plain("value"), plain("width")));
    elements.put("label", plainAll("for"));
    elements.put("li", plainAll("value"));
    elements.put("meter", plainAll("value", "min", "max", "low", "high", "optimum"));
    elements.put("ol", List.of(bool("reversed"), plain("start"), plain("type")));
    elements.put("optgroup", List.of(bool("disabled"), plain("label")));
    elements.put("option", List.of(bool("disabled"), plain("label"), bool("selected"), plain("value")));
    elements.put("output", plainAll("for", "form", "name"));
    elements.put("progress", plainAll("value", "max"));
    elements.put("select", List.of(
        plain("autocomplete"), bool("disabled"), plain("form"), bool("multiple"), plain("name"), bool("required"),
        plain("size")));
    elements.put("td", plainAll("colspan", "rowspan", "headers"));
    elements.put("textarea", List.of(
        plain("autocomplete"), plain("cols"), plain("dirname"), bool("disabled"), plain("form"), plain("maxlength"),
        plain("minlength"), plain("name"), plain("placeholder"), bool("readonly"), bool("required"), plain("rows"),
        plain("wrap")));
    elements.put("th", plainAll("colspan", "rowspan", "headers", "scope", "abbr"));
    // Elements with only the global attributes.
    for (String element : List.of("article", "aside", "div", "footer", "header", "hr", "kbd", "legend", "main", "nav",
        "p", "section", "span", "summary", "table", "tbody", "thead", "tr", "ul")) {
      elements.put(element, List.of());
    }
    return Map.copyOf(elements);
  }

  private static List<Attribute> plainAll(String... names) {
    return Arrays.stream(names).map(HtmlElements::plain).toList();
  }

  private static Attribute plain(String name) {
    return new Attribute(name, false);
  }

  private static Attribute bool(String name) {
    return new Attribute(name, true);
  }
}
