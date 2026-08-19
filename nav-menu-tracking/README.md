# Navigation menu tracking

Track mega menu and mobile menu clicks with PostHog. This example uses framework-free
vanilla JavaScript on the snippet install, so tag-manager setups such as Adobe Launch work.

Open `index.html` in a browser. Add your project token and host to the snippet in the
`<head>`. Then open a menu section and click a link. The events show up in your PostHog
project.

## Files

- `index.html` — the snippet install, a mega menu, and a mobile menu.
- `menu-tracking.js` — one delegated handler that fires the named events.
- `style.css` — basic layout for the two menus.

## Events

The example fires two events.

| Event                  | When it fires                       |
| ---------------------- | ----------------------------------- |
| `menu section toggled` | The visitor opens a menu section.   |
| `nav item clicked`     | The visitor clicks a menu link.     |

`nav item clicked` matches the event that PostHog fires inside its own app, so you inherit
a proven name.

## Properties

Each event carries only these custom properties.

| Property             | Example        | Meaning                                        |
| -------------------- | -------------- | ---------------------------------------------- |
| `menu_type`          | `mega`         | The menu wrapper the click came from.          |
| `menu_section`       | `products`     | The section the visitor opened.                |
| `menu_item`          | `docs`         | The link the visitor clicked.                  |
| `menu_item_position` | `2`            | The 1-based position of the link in its section.|

`menu section toggled` sends `menu_type` and `menu_section` only.

Do not add a `page_path` or a `device_type` property. Autocapture already sends `$pathname`,
`$device_type`, and `$host` on every event. Read those instead. This matters when your
content later redirects into the main domain for SEO. The event names and these four
properties stay the same after the move, so your reports survive it.

## Two markup routes

You can track the menu in two ways. Pick one route per menu. Do not run both on the same
menu, or you count each click twice.

### Route A: named capture (used in this example)

The HTML carries plain `data-menu-*` attributes. `menu-tracking.js` reads them and calls
`posthog.capture` with the event name and the four properties. One delegated handler on the
document covers every menu.

This route is safe for deep menus. You control the event name and every property in one
place. Use this route when a menu nests several levels.

### Route B: autocapture attributes

Autocapture reads `data-ph-capture-attribute-*` attributes natively. It walks the clicked
element and its ancestors, so you can set `menu_type` on the wrapper.

```html
<nav data-ph-capture-attribute-menu_type="mega">
    <a href="/docs" data-ph-capture-attribute-menu_item="docs" data-ph-capture-attribute-menu_section="resources">
        Docs
    </a>
</nav>
```

This route needs no JavaScript, but it has two limits.

- The merge runs outward from the clicked element. An ancestor **overwrites** the same
  attribute name that you set on the link. Set each attribute name at one level only.
- The walk stops at a fixed ancestor depth (`MAX_DOM_ANCESTOR_DEPTH`). A deep menu can put
  the wrapper out of reach.

Route B enriches the `$autocapture` event. It does not create a `nav item clicked` event.
For the recommended event names, use Route A.

## Multi-site setup

Point one estate at one project token. Do not split one estate across two tokens. Two tokens
count the same person twice, and you lose the cross-host journey.

The snippet in `index.html` sets the options that a multi-subdomain estate needs.

```js
posthog.init('<ph_project_api_key>', {
    api_host: '<ph_client_api_host>',
    persistence: 'localStorage+cookie',
    __preview_cookie_wins_on_conflict: true,
})
```

- `persistence: 'localStorage+cookie'` keeps the visitor in the cookie. A subdomain move
  keeps the same person.
- `__preview_cookie_wins_on_conflict: true` makes a subdomain's own cookie win a conflict.
  This flag still defaults to `false`.

PostHog shares its cookie only inside one registrable domain, for example across
`app.example.com` and `www.example.com`. A separate domain, for example `example.io`, gets
its own cookie. To join a visitor across two registrable domains, call `identify` with the
same distinct ID on both, or hand the distinct ID from one domain to the other.
