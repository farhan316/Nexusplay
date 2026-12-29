import { AppView, FilterCategory, GameItem } from '../types';

const DEFAULT_TITLE = 'NexusPlay – Play Free Online HTML5 Games | Unblocked Arcade';
const DEFAULT_DESC =
  'Play 12+ free online HTML5 games instantly with no downloads on NexusPlay. Space shooter, highway drift racing, snake, 2048, minesweeper, 3D runner & more.';
const DEFAULT_KEYWORDS =
  'free online games, unblocked games, HTML5 browser games, no download games, play snake online, 2048 game online, space shooter browser game, drift car racing game, minesweeper online, brick breaker arcade, indie game portal, publish HTML5 game, NexusPlay';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
}

function setDynamicJsonLd(payload: Record<string, unknown> | null) {
  const id = 'dynamic-game-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!payload) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applyRouteSeo(
  view: AppView,
  activeGame: GameItem | null,
  selectedCategory: FilterCategory,
  searchQuery: string
) {
  const baseUrl = window.location.origin + window.location.pathname;

  if (view === 'player' && activeGame) {
    const title = `${activeGame.title} – Play Free ${activeGame.category} Game Online | NexusPlay`;
    const desc = `${activeGame.description.slice(0, 148)}${activeGame.description.length > 148 ? '…' : ''}`;
    const keywords = [
      activeGame.title,
      `play ${activeGame.title} online`,
      `free ${activeGame.category.toLowerCase()} game`,
      'unblocked HTML5 game',
      ...activeGame.tags,
      'NexusPlay',
    ].join(', ');
    const canonical = `${baseUrl}?game=${encodeURIComponent(activeGame.id)}`;

    document.title = title;
    upsertMeta('name', 'description', desc);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', desc);
    upsertCanonical(canonical);

    setDynamicJsonLd({
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: activeGame.title,
      url: canonical,
      description: activeGame.description,
      genre: activeGame.category,
      keywords,
      gamePlatform: ['Web Browser', 'Desktop', 'Mobile'],
      operatingSystem: 'All',
      author: {
        '@type': 'Organization',
        name: activeGame.developer,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: activeGame.rating,
        ratingCount: Math.max(1, activeGame.ratingCount),
        bestRating: 5,
        worstRating: 1,
      },
    });
    return;
  }

  if (view === 'dashboard') {
    const title = 'Developer Dashboard – Upload & Publish HTML5 Games | NexusPlay';
    const desc = 'Upload single-file HTML5 games or HTTPS embeds, test live in a sandboxed viewport, and track plays, likes, and player ratings on NexusPlay.';
    const canonical = `${baseUrl}?view=dashboard`;
    document.title = title;
    upsertMeta('name', 'description', desc);
    upsertMeta('name', 'keywords', 'upload HTML5 game, publish browser game, indie game portal, game developer dashboard, host web game free');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', desc);
    upsertCanonical(canonical);
    setDynamicJsonLd(null);
    return;
  }

  if (searchQuery.trim()) {
    const q = searchQuery.trim();
    const title = `${q} Games – Free Online Search | NexusPlay`;
    document.title = title;
    upsertMeta('name', 'description', `Play free online HTML5 games matching ${q} directly in your browser on NexusPlay with zero downloads.`);
    upsertMeta('name', 'keywords', `${q} games, free ${q} online, HTML5 ${q}, NexusPlay`);
    upsertCanonical(baseUrl);
    setDynamicJsonLd(null);
    return;
  }

  if (selectedCategory !== 'All') {
    const cat = selectedCategory;
    const title = `Free ${cat} Games Online – Instant HTML5 Play | NexusPlay`;
    const desc = `Discover free online ${cat.toLowerCase()} browser games on NexusPlay. Play fast HTML5 titles with zero downloads on desktop, Chromebook, and mobile.`;
    document.title = title;
    upsertMeta('name', 'description', desc);
    upsertMeta('name', 'keywords', `free ${cat.toLowerCase()} games, online ${cat.toLowerCase()} browser games, unblocked ${cat.toLowerCase()} games, HTML5 ${cat.toLowerCase()}`);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', desc);
    upsertCanonical(baseUrl);
    setDynamicJsonLd(null);
    return;
  }

  document.title = DEFAULT_TITLE;
  upsertMeta('name', 'description', DEFAULT_DESC);
  upsertMeta('name', 'keywords', DEFAULT_KEYWORDS);
  upsertMeta('property', 'og:title', DEFAULT_TITLE);
  upsertMeta('property', 'og:description', DEFAULT_DESC);
  upsertMeta('property', 'og:url', baseUrl);
  upsertMeta('name', 'twitter:title', DEFAULT_TITLE);
  upsertMeta('name', 'twitter:description', DEFAULT_DESC);
  upsertCanonical(baseUrl);
  setDynamicJsonLd(null);
}
