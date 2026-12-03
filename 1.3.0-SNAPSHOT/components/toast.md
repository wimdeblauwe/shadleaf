# Toast

> A short message in a corner of the page that closes itself, sent by the server; for confirming an action, such as a saved form or a deleted row.

Source: https://shadleaf.dev/1.3.0-SNAPSHOT/components/toast/

A short message that appears in a corner of the page and closes by itself. The server sends it, in an htmx response or
after a redirect.

**Example: Toast.** The button sends an sl-toast event; the toaster shows it, and a screen reader announces it.

```html
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event has been created', description: 'Monday, January 3rd at 6:00pm'})">
  Show toast
</sl:button>

<sl:toaster id="toaster-default"/>
```

## When to use

- Confirming an action, such as "Member deleted" or "Settings saved".
- Saying that an htmx request failed.
- A message after a redirect, from a flash attribute.

Use something else for:

- A message that stays until the page changes: an [alert](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert.md).
- A question the user must answer: an [alert dialog](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert-dialog.md).

## One toaster, toasts from the server

A toast says what just happened, such as "Member deleted", and goes away by itself. The layout has one `<sl:toaster>`,
and the toasts come from the server, in one of three ways:

| Where the message comes from | How it gets to the toaster |
| --- | --- |
| An htmx request | The response header `HX-Trigger` sends the `sl-toast` event with the toast as its detail. |
| A full page load, e.g. after a redirect | The page renders `<sl:toast>`s in the toaster, from a flash attribute. |
| An htmx response that renders markup anyway | An out-of-band swap puts `<sl:toast>`s into the toaster. |

Put the toaster at the end of the layout's `<body>`, and let it render the toasts of a flash attribute:

```html
<body>
  ...
  <sl:toaster>
    <sl:toast th:each="toast : ${toasts}" th:title="${toast.title}" th:description="${toast.description}"
              th:variant="${toast.variant}" th:duration="${toast.duration}"/>
  </sl:toaster>
</body>
```

`Toast` (`io.github.wimdeblauwe.shadleaf.toast.Toast`) is what a controller writes for either path: a title, an
optional description, a variant and an optional duration.

```java
Toast.success("Member deleted")
Toast.error("Could not reach the mail server").withDescription("Your message was saved as a draft.")
Toast.of("Copied").withDuration(Duration.ofSeconds(2))
Toast.warning("Your session ends in 5 minutes").untilClosed()
```

### From an htmx response: `HX-Trigger`

This is what the toast is for: a controller answering an htmx request says what happened, whatever the response
swaps. With [htmx-spring-boot](https://github.com/wimdeblauwe/htmx-spring-boot):

```java
@HxRequest
@DeleteMapping("/members/{id}")
public String delete(@PathVariable long id, HtmxResponse htmxResponse, Model model) {
  Member member = memberService.delete(id);
  htmxResponse.addTrigger("sl-toast", Toast.success("%s was deleted".formatted(member.name())));
  return "members :: deleted";
}
```

The response gets `HX-Trigger: {"sl-toast": {"title": "Ada Lovelace was deleted", "description": null,
"variant": "success", "duration": null}}`; htmx dispatches the event after the swap, on the element that sent the
request or, when the swap removed it (a deleted row), on the document, and the toaster shows it. Several toasts in one response are a list: `htmxResponse.addTrigger("sl-toast", List.of(first, second))`.

- **The text is only ever text.** The toaster puts the title and description in with `textContent`, so a name such as
  `<b>Ada</b>` shows as typed and can never inject markup.
- **On htmx 2, use `HX-Trigger`**, not `HX-Trigger-After-Swap` or `-After-Settle` (which htmx 4 no longer has): those
  are dispatched on the element that sent the request, and when the swap removed it, the event reaches no one. See
  [Still using htmx 2?](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/htmx.md#still-using-htmx-2).
- **Not with a redirect.** An `HX-Redirect` or `HX-Location` loads another page, and the toast with it is gone. Put
  it in a flash attribute instead (next section).

### After a redirect: a flash attribute

A plain form post that redirects (post/redirect/get) puts the toast in a flash attribute, which the toaster in the
layout renders on the page the redirect loads:

```java
@PostMapping("/contact")
public String send(@Valid ContactForm form, BindingResult bindingResult, RedirectAttributes redirectAttributes) {
  if (bindingResult.hasErrors()) {
    return "contact";
  }
  contactService.send(form);
  redirectAttributes.addFlashAttribute("toasts", List.of(
      Toast.success("Message sent").withDescription("We answer within one working day.")));
  return "redirect:/contact";
}
```

The page the redirect loads then renders this toast in the layout's toaster (the `th:each` above), as below. Only
here in the docs does it stay (`duration="0"`), so you can look at it; in your application it closes after the
toaster's duration like any other.

**Example: Rendered by the server.** A toast the page renders, such as a flash attribute after a redirect. duration="0" keeps this one here.

```html
<sl:toaster id="toaster-server">
  <sl:toast variant="success" title="Message sent" description="We answer within one working day."
            duration="0"/>
</sl:toaster>
```

A screen reader announces such a toast a moment after the page loads (see [Announcement](#announcement)), but that
moment is also when it starts reading the new page, and not every screen reader lets one interrupt the other. When
the outcome is the whole point of the page, say it in the page too: in the title, or in an
[alert](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert.md).

### Out of band

A response that renders markup anyway can put a toast into the toaster itself, whose id is `toaster` unless you give it
another. Wrap the toasts in an element whose children a `beforeend` swap appends (an `ol` suits `li` toasts):

```html
<th:block th:fragment="invited">
  <form th:replace="~{members :: invite-form}"></form>
  <ol hx-swap-oob="beforeend:#toaster">
    <sl:toast variant="success" th:title="|Invitation sent to ${member.name}|"
              description="They get an email with a link to join the team."/>
  </ol>
</th:block>
```

A toast rendered this way can hold markup of its own, such as a link: content in `<sl:toast>` replaces the
description. Remember that the toast goes away (see [No action button](#no-action-button)).

### From your own script

The toaster listens for the event on the document, so your own Alpine markup (or any script) can send one too:

```html
<sl:button x-data x-on:click="$dispatch('sl-toast', {title: 'Link copied'})">Copy link</sl:button>
```

The detail is a toast (`{title, description, variant, duration}`), a list of them, or a string, the title.

## Variants

The variant sets the icon and its colour: none, a green check (`success`), a blue i (`info`), an amber triangle
(`warning`) and a red x (`error`). A screen reader announces an `error` at once, interrupting what it was reading; the
others when it is done. Give a toast a title that says what happened on its own ("Could not save"), since the icon is
decoration and is not read out, and the colour is not seen by everyone.

**Example: Variants.** The variant sets the icon and its colour; a screen reader announces an error at once.

```html
<sl:button variant="outline" x-data x-on:click="$dispatch('sl-toast', {title: 'Event has been created'})">
  Default
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event has been created', variant: 'success'})">
  Success
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Be at the area 10 minutes before the event time', variant: 'info'})">
  Info
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event start time cannot be earlier than 8am', variant: 'warning'})">
  Warning
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event has not been created', variant: 'error'})">
  Error
</sl:button>

<sl:toaster id="toaster-variants"/>
```

An icon of your own replaces the variant's, and takes its colour:

```html
<sl:toast title="Invitation sent">
  <sl:slot name="icon"><sl:icon name="mail"/></sl:slot>
</sl:toast>
```

## Rich colours

`rich-colors` on the toaster, Sonner's `richColors`, colours the whole toast by its variant: the background, the border,
the title, the description and the close button. A `default` toast keeps its colours.

```html
<sl:toaster rich-colors/>
```

**Example: Rich colours.** With rich-colors, the toaster colours the whole toast by its variant, as Sonner's richColors.

```html
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event has been created', description: 'Monday, January 3rd at 6:00pm', variant: 'success'})">
  Success
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Be at the area 10 minutes before the event time', description: 'The doors close at 6:00pm.', variant: 'info'})">
  Info
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event start time cannot be earlier than 8am', description: 'Pick a later time.', variant: 'warning'})">
  Warning
</sl:button>
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', {title: 'Event has not been created', description: 'The calendar could not be reached.', variant: 'error'})">
  Error
</sl:button>

<sl:toaster id="toaster-rich-colors" rich-colors/>
```

The colours are tokens, one per part and variant, each mixed from a status colour by default: `--success`, `--info`,
`--warning`, and `--destructive` for `error`. Change a status colour to change all of its parts, or one part on its own:

```css
:root {
  --success: oklch(0.6 0.13 175);       /* teal, every part of a success toast */
  --error-bg: oklch(0.97 0.02 25);      /* only an error toast's background */
}
```

| Part | Tokens | Shown |
| --- | --- | --- |
| Icon | `--success-icon`, `--info-icon`, `--warning-icon`, `--error-icon` | always |
| Background | `--success-bg`, ... | with `rich-colors` |
| Border | `--success-border`, ... | with `rich-colors` |
| Title | `--success-text`, ... | with `rich-colors` |
| Description | `--success-description`, ... (the title's colour by default) | with `rich-colors` |
| Close button | `--success-close`, ... (the title's colour by default) | with `rich-colors` |

The defaults keep the text at 4.5:1 and the icons at 3:1 or more against the toast's background, in light and dark mode
and with any shadcn theme. A colour of your own needs that contrast too.

The status variants of the [badge](https://shadleaf.dev/1.3.0-SNAPSHOT/components/badge.md#status-variants) and the [alert](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert.md#status-variants) use the
`--success-text`, `--info-text` and `--warning-text` tokens as well.

## Timing, pausing and closing

A toast closes after 5 seconds (`duration` on the toaster, or on one toast; `0` keeps it until it is closed). The
time stops while the pointer is on the toasts, while one of them has the focus and while the page is in another tab,
and at least a second is left afterwards, so nobody loses a toast while reading it. Choose a longer duration, or `0`,
for a toast with a long description.

- **The close button** closes one toast. It needs Alpine, so it only shows once Alpine runs; its label comes from the
  message `sl.toast.close` (see [Translating](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/translating.md)).
- **Alt+T** moves the focus to the newest toast from anywhere on the page; the toaster's name,
  "Notifications (Alt+T)" (message `sl.toaster.label`), tells screen reader users so. **Tab** then reaches the close
  buttons.
- **Escape** closes the toast that has the focus, and nothing else: an open dialog around it stays open.
- When the toast with the focus closes, the focus moves to the next toast, and after the last one back to where it was
  before.

## Several at once

Newer toasts stack in front of older ones; hovering or focusing them spreads them out. At most three
show (`visible-toasts`); the older ones wait, with their time stopped, and show again when a newer one closes.

**Example: Several at once.** Newer toasts stack in front; hover or focus them to spread them out, which also stops their time.

```html
<sl:button variant="outline" x-data
           x-on:click="$dispatch('sl-toast', [{title: 'Invitation sent to Ada'}, {title: 'Invitation sent to Grace'}, {title: 'Invitation sent to Alan', description: 'They get an email with a link to join the team.'}])">
  Invite three members
</sl:button>

<sl:toaster id="toaster-stack"/>
```

Where the user prefers reduced motion, toasts only fade in and out; they do not slide.

## Position

`position` puts the toasts in a corner or at the middle of the top or bottom edge: `top-left`, `top-center`,
`top-right`, `bottom-left`, `bottom-center` or `bottom-right` (the default). Right and left are the end
and the start of a line, so they swap on a right-to-left page. On a narrow screen the toasts take the full width.

```html
<sl:toaster position="top-center"/>
```

## Above a modal dialog

A modal dialog makes the rest of the page inert: it can be seen but not clicked, focused or read by a screen reader,
and the dialog is drawn above everything else. The toasts are a popover (in the top layer, above everything), and while
a modal dialog is open they move into it, so a toast about something done in a dialog that stays open shows above it,
can be closed and is announced. When the dialog closes they move back. A response that closes the dialog and shows a
toast (`HX-Trigger: {"sl-dialog-close": null, "sl-toast": {...}}`) works whichever event comes first.

## Announcement

The toasts themselves are not a live region, so a screen reader does not read them twice. The toaster has two empty
live regions from the start, one polite (`role="status"`) and one assertive (`role="alert"`, for errors), and writes
each toast's title and description into one of them when it arrives. A live region has to be on the page before its
content changes for a screen reader to notice, which is why they are in the toaster's markup rather than added with
the toast; a toast rendered with the page is written into them a moment after it loads. The messages are removed from
the live regions after a few seconds, so reading the page later finds each toast once, in the "Notifications" region,
while it shows. The region is only a landmark while it holds toasts.

## Focus after the thing is gone

A toast must not take the focus: it goes away, and the focus would fall to the top of the page with it. When an action
removes the element that had the focus, such as a Delete button in a table row, move the focus to what comes next and
let the toast say what happened. The [alert dialog's htmx example](https://shadleaf.dev/1.3.0-SNAPSHOT/components/alert-dialog.md#confirming-with-htmx) moves it to
the next row.

## No action button

A toast has no action button ("Undo"): it closes by itself, and whatever it offers is gone with it, for someone who
reads slowly, uses a screen reader or looked away. WCAG asks that a time limit on something the user has to do can be
turned off or extended. Put the action in the page (an Undo in the row's place, a link in the confirmation), and use the
toast to say what happened. If a toast you render out of band holds a link, the same must be reachable elsewhere, or
give it `duration="0"`.

## Left out

- **`toast()` in the browser.** The server sends toasts; a script can dispatch `sl-toast` (see above).
- **Action and cancel buttons**, and **promise and loading toasts**: see above; a loading state belongs on the button
  that started the request.
- **Swipe to dismiss.** The close button, Escape and the time do it.
- **`expand`** (always spread out), **`invert`**, **`offset`** and **`gap`** as
  props: the skins set the look, and the CSS custom properties `--toaster-offset` and `--toast-gap` on
  `.toaster-viewport` the spacing.
- **Updating a toast by id.**

## Without JavaScript

Without Alpine a toast rendered with the page still shows, in its corner, but it has no close button and does not go
away; events and out-of-band toasts need htmx or a script anyway.

## Attributes

### sl:toaster

Attributes of `<sl:toaster>`: Where toasts show: short messages in a corner of the page that close themselves, such as "Member deleted". Put one at the end of the layout's `body`. Toasts get there three ways: as `sl:toast`s inside it, which the server renders (e.g. from a flash attribute after a redirect); from an `sl-toast` event, which an htmx response sends with the `HX-Trigger` header; or swapped in out of band. A screen reader announces each toast, and toasts show above an open modal dialog and can be used there. Needs Alpine.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `id` | *string* | `toaster` | The toaster's id, which an out-of-band swap targets (`hx-swap-oob="beforeend:#toaster"`). |
| `position` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` | `bottom-right` | The corner or edge the toasts show in. `right` and `left` are the end and the start of a line. |
| `duration` | *number* | `5000` | How long a toast shows, in milliseconds, unless it sets its own. The time stops while the pointer is on the toasts, while one of them has the focus and while the page is hidden. `0` keeps toasts until they are closed. |
| `visible-toasts` | *number* | `3` | How many toasts show at once, the newest ones. Older ones wait, with their time stopped, and show again when a newer one closes. |
| `rich-colors` | *boolean* | — | Colour the whole toast by its variant, as Sonner's `richColors`: the background, the border, the title, the description and the close button, besides the icon, which has its variant's colour either way. The colours are tokens (`--success-bg`, `--error-text`, ...), derived from `--success`, `--info`, `--warning` and `--destructive`. A `default` toast keeps its colours. |

Every prop can also be set from an expression: `th:id="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

### sl:toast

Attributes of `<sl:toast>`: One toast in a `sl:toaster`: a title, an optional description and a close button. The server renders it for a message that has to show when the page loads, such as a flash attribute after a redirect, or in an out-of-band swap. Content of its own replaces the description. A toast goes away by itself, so it must never hold the only way to do something.

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `title` | *string* | **required** | What happened, in a few words: "Member deleted". |
| `description` | *string* | — | More about it, under the title. |
| `variant` | `default`, `success`, `info`, `warning`, `error` | `default` | The kind of message, shown by its icon: none, a check, an i, a warning triangle or an x, in the variant's colour (`--success-icon`, ...). The toaster's `rich-colors` colours the rest of the toast too. A screen reader announces an `error` at once, interrupting what it reads; the others when it is done. |
| `duration` | *number* | — | How long this toast shows, in milliseconds, instead of the toaster's `duration`. `0` keeps it until it is closed. |

Every prop can also be set from an expression: `th:title="${...}"`. Any other attribute passes through to the rendered element, and `class` is appended.

## Styling hooks

The classes and attributes your own CSS can select to restyle the component, as explained in
[your own CSS rules](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/adjustability.md#5-your-own-css-rules).

### sl:toaster

Styling hooks of `<sl:toaster>`.

**Parts**

| Class | Element |
| --- | --- |
| `.toaster` | `<div>` |
| `.toaster-list` | `<ol>` |
| `.toaster-viewport` | `<div>` |

**Props**

| Prop | Selector | Values |
| --- | --- | --- |
| `position` | `.toaster-viewport[data-position="…"]`, `.toaster-viewport:not([data-position])` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`; `bottom-right` (default) |
| `rich-colors` | `.toaster-viewport[data-rich-colors="…"]`, `.toaster-viewport:not([data-rich-colors])` | `true`; `false` (default) |

**States**

| Selector | Values |
| --- | --- |
| `.toaster-list[data-expanded]` | *present or absent* |
| `.toaster-list[data-stacked]` | *present or absent* |

### sl:toast

Styling hooks of `<sl:toast>`.

**Parts**

| Class | Element |
| --- | --- |
| `.toast` | `<li>` |
| `.toast-close` | `<button>` |
| `.toast-content` | `<div>` |
| `.toast-description` | `<div>` |
| `.toast-title` | `<div>` |

**Props**

| Prop | Selector | Values |
| --- | --- | --- |
| `variant` | `.toast[data-variant="…"]`, `.toast:not([data-variant])` | `success`, `info`, `warning`, `error`; `default` (default) |

**States**

| Selector | Values |
| --- | --- |
| `.toast[data-behind]` | *present or absent* |
| `.toast[data-hidden]` | *present or absent* |
| `.toast[data-removed]` | *present or absent* |

## JavaScript

A small Alpine component, `slToaster`, is on `<sl:toaster>`: it renders as
`<div class="toaster" x-data="slToaster">`.

- **It needs no Alpine plugin.** If you load Alpine yourself (`shadleaf.assets.alpine=external`), plain Alpine is
  enough. See [Alpine](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/alpine.md).
- **Keep your own `x-data` off `<sl:toaster>`.** An element has one `x-data`.
- **One toaster per page.** A second one works, but the first takes every event.
- **htmx history:** back and forward ask the server for the page again, so going back never shows an old toast. On
  htmx 2, the toaster removes its toasts before htmx saves the page in its history cache, with the same result.

| Event | On | Effect |
| --- | --- | --- |
| `sl-toast` | anything (it bubbles to the document), or the document | Shows the toast in its detail: `{title, description, variant, duration}`, a list of them, or a string. |
