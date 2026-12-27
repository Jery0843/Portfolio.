<script lang="ts">
    import '../app.css';
    import 'lenis/dist/lenis.css';
    import { page } from '$app/state';
    import { afterNavigate } from '$app/navigation';
    import { onMount } from 'svelte';
    import Navigation from '$lib/components/Navigation.svelte';
    import World from '$lib/components/World.svelte';
    import Transition from '$lib/components/Transition.svelte';
    import { serializeSchema } from '$lib/utils/schema';
    let { children } = $props();
    // Names the page's theme in app.css and its set in lib/world/sets.
    let theme = $derived(page.error ? 'home' : page.url.pathname.split('/')[1] || 'home');
    const links = [
        { href: '/', label: 'Home' }, { href: '/about', label: 'About' },
        { href: '/projects', label: 'Projects' }, { href: '/experience', label: 'Experience' },
        { href: '/education', label: 'Education' }, { href: '/skills', label: 'Skills' },
        { href: '/certificates', label: 'Certificates' }, { href: '/contact', label: 'Contact' }
    ];
    const siteNavSchema = { '@context': 'https://schema.org', '@type': 'SiteNavigationElement', name: 'Main Navigation', url: 'https://jerome.co.in', hasPart: [...links.map(link => ({ '@type': 'WebPage', name: link.label, url: `https://jerome.co.in${link.href === '/' ? '' : link.href}` })), { '@type': 'WebPage', name: "0xJerry's Lab", url: 'https://0xjerry.jerome.co.in' }] };
    let scroll: import('lenis').default | undefined;
    // Take SvelteKit's new scroll position and drop momentum left over from the previous page.
    afterNavigate(() => { scroll?.stop(); scroll?.resize(); scroll?.start(); });
    onMount(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let gone = false;
        import('lenis').then(({ default: Lenis }) => { if (!gone) scroll = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 }); }).catch(() => { /* native scrolling still works */ });
        return () => { gone = true; scroll?.destroy(); };
    });
</script>

<svelte:head>
    <meta name="yandex-verification" content="f845cb8aae27c0aa" />
    {@html `<script type="application/ld+json">${serializeSchema(siteNavSchema)}<\/script>`}
</svelte:head>

<div class="site" data-page={theme}>
<a class="skip-link" href="#main-content">Skip to content</a>
<World name={theme} />
<Navigation {links} />
<Transition />
{#key page.url.pathname}
    <main id="main-content" tabindex="-1">{@render children()}</main>
{/key}
<footer class="foot">
    <p>© {new Date().getFullYear()} Jerome Andrew K</p>
    <nav aria-label="Elsewhere">
        <a href="https://github.com/Jery0843" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/jeromeandrewk/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="https://x.com/0xJerry__" target="_blank" rel="noreferrer">X</a>
        <a href="https://0xjerry.jerome.co.in/" target="_blank" rel="noreferrer">Blog</a>
    </nav>
</footer>
</div>
