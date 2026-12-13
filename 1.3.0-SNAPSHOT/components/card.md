# Card

> A bordered box for related content and actions, built from its parts; for a sign-in form, a dashboard tile or a section of a settings page.

Source: https://shadleaf.dev/1.3.0-SNAPSHOT/components/card/

A bordered box that groups content about one thing, with an optional header (title, description, an action) and
footer. It holds anything: text, a form, a table, a chart.

**Example: Card.**

```html
<sl:card>
  <sl:card-header>
    <sl:card-title level="3">Order #1042</sl:card-title>
    <sl:card-description>Placed on 12 September</sl:card-description>
    <sl:card-action><sl:badge variant="secondary">Shipped</sl:badge></sl:card-action>
  </sl:card-header>
  <sl:card-content>
    <p>Three items, delivered to the Antwerp warehouse.</p>
  </sl:card-content>
  <sl:card-footer>
    <sl:button as="a" href="/orders/1042" variant="outline">View order</sl:button>
  </sl:card-footer>
</sl:card>
```

## When to use

- A sign-in or settings form in a box of its own.
- A tile on a dashboard: a figure, a chart, a short list.
- One section of a settings or detail page, such as "Billing" or "Notifications".
- A grid of things to choose from, such as plans or projects.

Use something else for:

- A row in a list (a file, a member, a notification): an [item](https://shadleaf.dev/1.3.0-SNAPSHOT/components/item.md), or several in an item group.
- A message the user should notice: an [alert](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert.md).
- Nothing to show yet: an [empty state](https://shadleaf.dev/1.3.0-SNAPSHOT/components/empty.md).

## Built from parts

A card is `<sl:card>` plus the parts you need: `<sl:card-header>` (holding `<sl:card-title>`,
`<sl:card-description>` and `<sl:card-action>`), `<sl:card-content>` and `<sl:card-footer>`. Use any of them, in any
order. Each part is its own component, so it has its own attributes and IDE completion, and passes every other
attribute through.

A card takes the width of its container; set it from your layout.

**Example: Content only.**

```html
<sl:card>
  <sl:card-content><p>A card needs none of its parts but one.</p></sl:card-content>
</sl:card>
```

## An action in the header

`<sl:card-action>` puts a button, badge or menu at the end of the header. Beside a title and a description it sits at
the top; beside a title alone it lines up with the title.

**Example: Action.** An action beside a title alone lines up with the title.

```html
<sl:card>
  <sl:card-header>
    <sl:card-title level="3">Products</sl:card-title>
    <sl:card-action><sl:button variant="secondary" size="sm">Add product</sl:button></sl:card-action>
  </sl:card-header>
  <sl:card-content><p>Two posters and a set of postcards.</p></sl:card-content>
</sl:card>
```

## A title that is a heading

`<sl:card-title>` is plain text unless you give it a `level`. With one, it is announced as a heading of that level, so
screen reader users can jump between cards. Pick the level that fits the page: a card under an `<h2>` gets
`level="3"`.

## Small

`size="sm"` tightens the spacing inside the card and between its parts.

**Example: Small.**

```html
<sl:card size="sm">
  <sl:card-header>
    <sl:card-title level="3">Late orders</sl:card-title>
    <sl:card-description>Past their delivery date</sl:card-description>
  </sl:card-header>
  <sl:card-content><p>3</p></sl:card-content>
</sl:card>
```

## Dividing lines

`border` on the header or the footer draws a line between it and the content, with matching spacing. It works without
utility classes, so also with the standalone stylesheet.

**Example: Dividing lines.**

```html
<sl:card>
  <sl:card-header border>
    <sl:card-title level="3">Notifications</sl:card-title>
    <sl:card-description>What we email you about</sl:card-description>
  </sl:card-header>
  <sl:card-content><p>Order updates and weekly summaries.</p></sl:card-content>
  <sl:card-footer border>
    <sl:button>Save</sl:button>
    <sl:button variant="ghost">Cancel</sl:button>
  </sl:card-footer>
</sl:card>
```

## Attributes

### sl:card

Attributes of `<sl:card>`: A container for related content and actions. Build it from its parts, in any order and number: `sl:card-header` (holding `sl:card-title`, `sl:card-description` and `sl:card-action`), `sl:card-content` and `sl:card-footer`. An `img` as the first or last child runs to the card's edges.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `size` | `default`, `sm` | `default` | Spacing inside the card and between its parts. |

Every prop can also be set from an expression: `th:size="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

### sl:card-header

Attributes of `<sl:card-header>`: The top of a card: a `sl:card-title`, an optional `sl:card-description` below it, and an optional `sl:card-action` beside both.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `border` | *boolean* | — | A dividing line below the header, with matching spacing. |

Every prop can also be set from an expression: `th:border="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

### sl:card-title

Attributes of `<sl:card-title>`: The title of a card, inside `sl:card-header`.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `level` | `1`, `2`, `3`, `4`, `5`, `6` | — | Heading level. With it the title is a heading (`role="heading"` and `aria-level`) that screen reader users can jump to; without it, plain text. Pick the level that fits the page's outline. |

Every prop can also be set from an expression: `th:level="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

### sl:card-description

Attributes of `<sl:card-description>`: Supporting text below a `sl:card-title`, inside `sl:card-header`.

`sl:card-description` declares no props; every attribute passes through.

### sl:card-action

Attributes of `<sl:card-action>`: An action in the top end corner of a card, such as a button or a badge, inside `sl:card-header`.

`sl:card-action` declares no props; every attribute passes through.

### sl:card-content

Attributes of `<sl:card-content>`: The body of a card.

`sl:card-content` declares no props; every attribute passes through.

### sl:card-footer

Attributes of `<sl:card-footer>`: The bottom of a card, for actions or a summary.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `border` | *boolean* | — | A dividing line above the footer, with matching spacing. |

Every prop can also be set from an expression: `th:border="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

## Styling hooks

The classes and attributes your own CSS can select to restyle the component, as explained in
[your own CSS rules](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/adjustability.md#5-your-own-css-rules).

### sl:card

Styling hooks of `<sl:card>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card` | `<div>` |

**Props**

| Prop | Selector | Values |
| --- | --- | --- |
| `size` | `.card[data-size="…"]`, `.card:not([data-size])` | `sm`; `default` (default) |

### sl:card-header

Styling hooks of `<sl:card-header>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-header` | `<div>` |

**Props**

| Prop | Selector | Values |
| --- | --- | --- |
| `border` | `.card-header[data-border="…"]`, `.card-header:not([data-border])` | `bottom`; `false` (default) |

### sl:card-title

Styling hooks of `<sl:card-title>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-title` | `<div>` |

### sl:card-description

Styling hooks of `<sl:card-description>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-description` | `<div>` |

### sl:card-action

Styling hooks of `<sl:card-action>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-action` | `<div>` |

### sl:card-content

Styling hooks of `<sl:card-content>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-content` | `<div>` |

### sl:card-footer

Styling hooks of `<sl:card-footer>`.

**Parts**

| Class | Element |
| --- | --- |
| `.card-footer` | `<div>` |

**Props**

| Prop | Selector | Values |
| --- | --- | --- |
| `border` | `.card-footer[data-border="…"]`, `.card-footer:not([data-border])` | `top`; `false` (default) |
