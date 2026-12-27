<script lang="ts">
    // Covers the screen while the next page's 3D set is built. Only transform and opacity move,
    // so the browser keeps animating while that build blocks the main thread.
    import { onNavigate } from '$app/navigation';
    import { scene } from '$lib/world/state.svelte';

    // Both must outlast the slowest piece's delay plus its .32s move (certificates: .525s).
    const CLOSE = 540, OPEN = 560, GIVE_UP = 4000;
    // Pieces per page: columns and rows. Their look is in app.css under .cover.
    const GRIDS: Record<string, [number, number]> = {
        home: [2, 1], about: [12, 8], projects: [2, 1], experience: [1, 6],
        education: [1, 5], skills: [10, 6], certificates: [5, 4], contact: [1, 6]
    };
    const theme = (path: string) => { const name = path.split('/')[1]; return name in GRIDS ? name : 'home'; };

    let to = $state('');
    let phase = $state<'ready' | 'shut' | 'out'>('ready');
    let arrived = $state(false);
    let timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const reset = () => { timers.forEach(clearTimeout); timers = []; };

    let run = 0; // which navigation the cover belongs to
    let release: (() => void) | undefined; // lets the waiting navigation continue
    function proceed() { release?.(); release = undefined; }

    function open() {
        if (phase !== 'shut') return;
        reset();
        phase = 'out';
        scene.covered = false;
        later(OPEN, () => { to = ''; });
    }

    // The visitor changed their mind: take the cover away without waiting for a set.
    function cancel() {
        run++;
        reset();
        proceed();
        scene.covered = false;
        phase = 'out';
        later(OPEN, () => { to = ''; });
    }

    onNavigate(({ from, to: next, complete }) => {
        if (!next || !from || document.hidden) return;
        const target = theme(next.url.pathname);
        if (theme(from.url.pathname) === target) {
            if (to && to !== target) cancel();
            return;
        }
        const id = ++run;
        const closed = phase === 'shut' && to !== ''; // already covering: stay closed
        reset();
        proceed();
        to = target;
        arrived = false;
        scene.shown = '';
        if (!closed) phase = 'ready';
        const done = () => { if (id === run) arrived = true; };
        complete.then(done, done);
        return new Promise<void>((resolve) => {
            release = resolve;
            const close = () => {
                if (id !== run) return;
                phase = 'shut';
                later(CLOSE, () => {
                    scene.covered = true;
                    later(GIVE_UP, open); // never leave the visitor behind a cover
                    proceed();
                });
            };
            // Two frames, so the open position is painted before the pieces start closing.
            if (closed) close(); else requestAnimationFrame(() => requestAnimationFrame(close));
        });
    });
    $effect(() => { if (arrived && scene.shown === to) open(); });

    const columns = $derived(GRIDS[to]?.[0] ?? 1);
    const rows = $derived(GRIDS[to]?.[1] ?? 1);
</script>

{#if to}
    {#key to}
        <div class="cover {phase}" data-to={to} style:--cols={columns} style:--rows={rows} aria-hidden="true">
            <div class="pieces">
                {#each { length: columns * rows } as _, i}
                    {@const x = i % columns}
                    {@const y = Math.floor(i / columns)}
                    <i style:--i={i} style:--x={x} style:--y={y} style:--far={Math.hypot(x - (columns - 1) / 2, y - (rows - 1) / 2)}></i>
                {/each}
            </div>
            <div class="peek" style:background-image={`url(/stills/${to}.webp)`}></div>
            <b></b>
        </div>
    {/key}
{/if}
