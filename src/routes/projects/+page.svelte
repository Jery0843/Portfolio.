<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import ItemListSchema from '$lib/components/ItemListSchema.svelte';
    import SoftwareAppSchema from '$lib/components/SoftwareAppSchema.svelte';
    import Record from '$lib/components/Record.svelte';
    import { onMount } from 'svelte';
    import { page } from '$app/state';
    import { projects } from '$lib/content/projects';
    import { builds, ctfs, slug } from '$lib/portfolio';

    // Open the CTF named in the address, and keep old /projects?project=ID links working.
    let opened = $state('');
    onMount(() => {
        const id = Number(page.url.searchParams.get('project'));
        const old = id ? projects.find((p) => p.id === id) : undefined;
        opened = old ? slug(old.title) : page.url.hash.slice(1);
        if (opened) requestAnimationFrame(() => document.getElementById(opened)?.scrollIntoView());
    });
</script>

<SEO
    title="Projects - Jerome Andrew K | Cybersecurity Projects & CTF Challenges"
    description="Explore Jerome Andrew K's cybersecurity projects including SecureHive encryption tool, CTF challenges from HackTheBox & TryHackMe, machine learning research, and penetration testing work."
    keywords="cybersecurity projects, CTF writeups, HackTheBox, TryHackMe, SecureHive, ethical hacking projects, penetration testing projects, security tools"
    canonical="https://jerome.co.in/projects"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Projects" pageUrl="/projects" />
<ItemListSchema projects={projects} />
<SoftwareAppSchema apps={[
    { name: 'JTorrent', url: 'https://jtorrent.in/', description: 'Browser-based torrent downloader that fetches and verifies torrents in the cloud, with a command-line client.', category: 'UtilitiesApplication', operatingSystem: 'Any (Web-based)' },
    { name: 'SecureHive', url: 'https://securehive.securenotepad.tech/', description: 'Python-based file and folder encryption application with AES encryption, RSA key management, and cross-platform GUI.', category: 'SecurityApplication', operatingSystem: 'Windows, macOS, Linux' },
    { name: 'TorForge', url: 'https://github.com/jery0843/torforge', description: 'Transparent Tor proxy with AI-powered circuit selection, post-quantum encryption, and steganography mode.', category: 'SecurityApplication', operatingSystem: 'Linux' },
    { name: 'Kali Secure Notepad', url: 'https://securenotepad.tech/', description: 'Privacy-focused note-taking app with zero-knowledge encryption, tamper detection, and real-time security monitoring.', category: 'SecurityApplication', operatingSystem: 'Cross-platform' }
]} />

<section class="aisle" data-shot="aisle">
    <h1>Projects</h1>
    <div class="aisle-foot">
        <p>Cybersecurity tools, research projects, and development work.</p>
        <ol>{#each builds as project}<li><a href={`#${slug(project.title)}`}>{project.title}</a></li>{/each}<li><a href="#ctfs">{ctfs.length} CTFs</a></li></ol>
    </div>
</section>

{#each builds as project, i}
    <article class="chapter" id={slug(project.title)}>
        <header data-shot={`screen${i}`} class:flip={i % 2 === 1}>
            <h2>{project.title}</h2>
            <p>{project.category}, {project.duration}<br />{project.affiliation}<br />{project.status}, {project.difficulty.toLowerCase()} level</p>
        </header>
        <div class="band solid">
            <div class="band-lead"><p>{project.overview}</p><a class="btn solid-btn" href={project.url} target="_blank" rel="noreferrer">Open {project.title}</a></div>
            <div class="band-body"><Record item={project} /></div>
        </div>
    </article>
{/each}

<section class="field" id="ctfs" data-shot="pins">
    <h2>{ctfs.length} CTFs</h2>
    <p>One pin for each of the 4,267 people at OffSec Echo Response. The red one is me, at 236.</p>
</section>

<section class="board" data-shot="ranks">
    <div class="solid">
        {#each ctfs as ctf}
            <details id={slug(ctf.title)} open={opened === slug(ctf.title)}>
                <summary><b class:plain={!ctf.result}>{ctf.result?.[0] ?? ctf.status}</b><span><strong>{ctf.title}</strong><small>{ctf.result ? `${ctf.result[1]}, ` : ''}{ctf.duration.trim()}</small></span><i aria-hidden="true"></i></summary>
                <div class="inside">
                    <p class="facts">{ctf.affiliation}. {ctf.difficulty} level, {ctf.status.toLowerCase()}.</p>
                    <p class="big">{ctf.overview}</p>
                    <Record item={ctf} />
                    {#if ctf.url !== '#'}<a class="btn" href={ctf.url} target="_blank" rel="noreferrer">Open {ctf.title}</a>{/if}
                </div>
            </details>
        {/each}
    </div>
</section>
