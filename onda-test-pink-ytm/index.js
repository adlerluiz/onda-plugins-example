// Test plugin: pink background on YouTube Music.
// Shows the ctx.sources.addStyle API, which adds CSS to a source's page (CSS only, never scripts)
// and re-applies it whenever the page reloads. Requires "sources" in manifest.json permissions.

const PINK_CSS = `
html, body, ytmusic-app, ytmusic-app-layout, #layout, #content,
ytmusic-browse-response, ytmusic-search-page, ytmusic-player-page,
ytmusic-nav-bar, #nav-bar-background, #nav-bar-divider,
ytmusic-player-bar, #player-bar-background,
ytmusic-guide-renderer, #guide-wrapper, #guide-spacer, #mini-guide-background,
tp-yt-app-drawer, tp-yt-app-drawer #contentContainer {
  background: #ff8fc8 !important;
}
ytmusic-app {
  --ytmusic-background: #ff8fc8 !important;
  --ytmusic-general-background-a: #ff8fc8 !important;
  --ytmusic-general-background-b: #ff8fc8 !important;
  --ytmusic-general-background-c: #ff8fc8 !important;
}
/* Dark gradient and background image at the top of pages */
ytmusic-browse-response .background-gradient {
  background: none !important;
}
ytmusic-fullbleed-thumbnail-renderer {
  opacity: 0 !important;
}
`;

const ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2.5a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 22z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1" fill="currentColor"/></svg>`;

export async function activate(ctx) {
  let removeStyle = null;
  let on = ctx.storage.get('on') ?? true;

  const apply = async () => {
    if (on && !removeStyle) {
      removeStyle = await ctx.sources.addStyle({ id: 'pink-bg', provider: 'youtube-music', css: PINK_CSS });
    } else if (!on && removeStyle) {
      removeStyle();
      removeStyle = null;
    }
    ctx.ui.refreshActions();
  };

  ctx.ui.addAction({
    id: 'toggle-pink',
    title: 'Pink YouTube Music',
    iconSvg: ICON,
    keywords: 'pink background color youtube music test rosa fundo cor teste',
    isActive: () => on,
    onClick: async () => {
      on = !on;
      ctx.storage.set('on', on);
      try {
        await apply();
      } catch (err) {
        ctx.ui.showToast(`Could not change YouTube Music: ${err}`);
      }
    },
  });

  try {
    await apply();
  } catch (err) {
    ctx.ui.showToast(`Could not change YouTube Music: ${err}`);
  }
}
