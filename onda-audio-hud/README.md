# Onda Desktop — Plugin API

**Onda Desktop** plugins are JavaScript modules (ES modules) that come with a `manifest.json` file.

This plugin (Audio HUD & Minimal Pulse) is also the reference example: it adds an action, opens its own window and registers a visual scene.

## Folder structure

```text
my-plugin/
├── manifest.json
└── index.js
```

**A single JS file.** Onda only installs `manifest.json` and the entry file, and the code runs as an isolated module, so importing other files from the folder does not work: everything has to live in `index.js`.

### `manifest.json`

```json
{
  "id": "onda-audio-hud",
  "name": "Audio HUD & Minimal Pulse",
  "version": "1.0.0",
  "author": "Onda Team",
  "description": "Short description of the plugin.",
  "entry": "index.js",
  "permissions": ["playback", "audio", "ui", "scenes", "storage"]
}
```

- `id`: letters, digits, `.`, `_` or `-`. Must be unique among installed plugins.
- `id`, `name`, `version` and `entry` are required.
- `permissions`: today only **`sources`** is actually enforced (without it, `ctx.sources.addStyle` is refused). The others tell the user what the plugin uses and are shown before a one-click install. Declare them anyway.

## Lifecycle (`index.js`)

The module must export `activate(ctx)` and may export `deactivate()` and `renderWindow(ctx)` (as named exports or `export default { activate, deactivate, renderWindow }`):

```js
export function activate(ctx) {
  // Set up actions, listeners and scenes
}

export function deactivate() {
  // Extra cleanup (whatever was registered through ctx is removed automatically)
}
```

Turning a plugin off or removing it undoes everything it added: actions, widgets, scenes, windows and CSS on source pages.

## Install with one click (`onda://`)

Publish `manifest.json` and the entry file in the same folder of an **https** site and use the link:

```
onda://plugins/install?url=https://your-site.com/my-plugin/manifest.json
```

(encode `url` with `encodeURIComponent` when building the link). Onda opens, downloads both files and shows the name, version, author, source site and permissions. **It only installs after the user clicks Install.** If the plugin is already installed, the screen becomes "Update". Rules: https only, no redirects, the entry file on the same site and folder as the manifest, manifest up to 64 KB and code up to 2 MB.

## Own window (`renderWindow`)

Besides `activate(ctx)`, a plugin can export `renderWindow(ctx)`. It runs inside the window opened with `ctx.ui.openWindow` and gets the same `ctx` (playback, audio, controls, storage) plus `ctx.window`. It may return a cleanup function.

```js
export function activate(ctx) {
  ctx.ui.addAction({
    id: 'open', title: 'My panel', iconSvg: ICON,
    onClick: () => ctx.ui.openWindow({ id: 'panel', width: 300, height: 170, alwaysOnTop: true }),
  });
}

export function renderWindow(ctx) {
  const el = document.createElement('div');
  ctx.window.root.appendChild(el);
  return ctx.onSnapshot((snap) => { el.textContent = snap.track?.title ?? '—'; });
}
```

## `OndaPluginContext` (`ctx`) reference

- `ctx.pluginId` (`string`): plugin ID from the manifest.
- `ctx.manifest` (`PluginManifest`): the full manifest.
- `ctx.getSnapshot()` (`PlayerSnapshot | null`): current player state (track, playback, source, queue…).
- `ctx.onSnapshot(cb)` (`() => void`): called on every state change.
- `ctx.onTrackChange(cb)` (`() => void`): called only when the track changes.
- `ctx.onAudioFrame(cb)` (`() => void`): real-time audio frames (`rms`, `bass`, `mid`, `treble`, `isBeat`, `bins`, `timestamp`), values from 0 to 1.
- `ctx.playback`:
  - `toggle()`, `next()`, `prev()`, `seek(ms)`, `setVolume(v)`
- `ctx.ui`:
  - `addAction({ id, title, iconSvg, onClick, keywords?, isActive? })`: registers an action. It shows up in the top bar's actions menu (the arrow next to the settings gear) and in the command palette (Ctrl+K, Plugins group), with the plugin name next to it. A plugin never puts an icon straight on the bar: the bar holds at most 3 actions and the user picks them with the pin in the menu.
  - `refreshActions()`: tells Onda that an action's `isActive` changed, so the bar, menu and palette show the new state.
  - `addHeaderButton(...)`: old name of `addAction`, kept for existing plugins.
  - `addOverlayWidget(id, elementOrHtml)`: draws over Onda's interface. It cannot cover the source's player, which is a separate native view; use a window for that.
  - `openWindow({ id, title?, width?, height?, alwaysOnTop?, resizable? })`: opens (or brings to front) the plugin's **own window**, like the miniplayer. The user moves, resizes and closes it, and it stays visible on top of any Onda screen, including the source's player. Its content comes from the `renderWindow(ctx)` export. Turning the plugin off or removing it closes its windows. Defaults: 320 × 240, not always on top, resizable.
  - `closeWindow(id)`: closes the window.
  - `showToast(message)`
- `ctx.window`: only exists inside the plugin's window: `{ id, root, close() }`. Draw into `root`. The window has no system title bar: the user drags it from any point that is not a button, link or field (mark other elements with `data-no-drag`). On hover, Onda shows the **always on top** and **close** buttons in the top-right corner, like the miniplayer; keep about 60 px free there. `ctx.window.close()` also closes it.
- `ctx.scenes`:
  - `register(manifest, factory)`: registers a new visualizer in Immersive Mode (`VisualSceneInstance`: `mount`, `onStateChange`, `onAudioFrame`, `onResize`, `destroy`).
- `ctx.sources`:
  - `addStyle({ id, provider, css })`: adds CSS to a source's page (e.g. `provider: 'youtube-music'`). **CSS only**: the page runs with the user's account signed in, and plugins never run code there. Requires `"sources"` in `permissions`. The CSS comes back by itself when the page reloads; returns a function that removes it. Up to 64 KB. Providers: `youtube-music`, `youtube`, `spotify`, `apple-music`, `amazon-music`, `tidal`, `deezer`, `qobuz`, `soundcloud`. Example: [`onda-test-pink-ytm`](../onda-test-pink-ytm).
- `ctx.storage`:
  - `get(key)` / `set(key, value)`: storage isolated per plugin, in `localStorage`.

## Limits and caveats

- **Trust:** plugin code runs inside Onda with the same access as its interface. Only install plugins from people you trust. Source pages are the exception: there, plugins can only add CSS.
- An error in `activate` turns off only that plugin and is logged to the console; the rest of the app keeps working.
