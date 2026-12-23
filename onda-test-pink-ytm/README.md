# Test: Pink YouTube Music

A test plugin. It turns the YouTube Music page background pink, inside Onda.

- It turns on when the plugin is activated. To turn it off and on again, use **Pink YouTube Music** in the actions menu (the arrow next to the settings gear) or in Ctrl+K.
- The choice is saved.
- Turning the plugin off or removing it removes the pink right away.

## What it shows

The `ctx.sources.addStyle({ id, provider, css })` API, which adds CSS to a source's page:

- **CSS only.** The source's page runs with the user's account signed in; the plugin never runs code there, it only changes how the page looks.
- Requires `"sources"` in `permissions` in `manifest.json`.
- The CSS comes back by itself when the page reloads or navigates.
- Returns a function that removes the CSS. Turning the plugin off removes everything it added.
- `provider` is the source id: `youtube-music`, `youtube`, `spotify`, `apple-music`, `amazon-music`, `tidal`, `deezer`, `qobuz` or `soundcloud`.
- Up to 64 KB of CSS per style.
- Tip: sites use `!important` and many layers with their own colors. Prefer `background: none` or `opacity: 0` over `display: none`, which can break the page layout.
