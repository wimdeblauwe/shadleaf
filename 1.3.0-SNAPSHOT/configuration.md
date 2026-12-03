# Configuration

> The shadleaf.* properties of the Spring Boot starter, with their defaults.

Source: https://shadleaf.dev/1.3.0-SNAPSHOT/configuration/

Shadleaf works without any configuration. These properties go in your `application.properties` (or
`application.yaml`) when you want to change a default; each one links to the page that explains it.

| Property                       | Default      |                                                                                                                                                                                  |
|--------------------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `shadleaf.skin`                | `vega`       | The visual identity; see [Skin](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/adjustability.md#4-skin) for the list.                                                                                                   |
| `shadleaf.assets.variant`      | `standalone` | `embedded` leaves out Tailwind's reset, for applications that compile Tailwind themselves.                                                                                       |
| `shadleaf.assets.alpine`       | `bundled`    | Where Alpine.js comes from: `bundled`, `csp` or `external`; see [Alpine.js](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/alpine.md).                                                                                  |
| `shadleaf.csp.nonce-attribute` | `cspNonce`   | The request attribute holding a CSP nonce for the theme script.                                                                                                                  |
| `shadleaf.security.login-url`  | `/login`     | Where the user menu's Sign in link goes; `/oauth2/authorization/<id>` with one OAuth2 login client. See [Spring Security](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/spring-security.md#sign-in-and-sign-out-urls). |
| `shadleaf.security.logout-url` | `/logout`    | Where the user menu's sign-out form posts to; see [Spring Security](https://shadleaf.dev/1.3.0-SNAPSHOT/guides/spring-security.md#sign-in-and-sign-out-urls).                                                       |
| `shadleaf.dev.web-types-file`  |              | Writes IDE metadata for your components; see [IDE completion](https://shadleaf.dev/1.3.0-SNAPSHOT/ide-completion.md).                                                                                               |
