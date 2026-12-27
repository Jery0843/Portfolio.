<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import CredentialSchema from '$lib/components/CredentialSchema.svelte';
    import { certificates } from '$lib/content/certificates';
    import { portfolioDate } from '$lib/utils/dates';
    import { board } from '$lib/world/state.svelte';
    let category = $state('All');
    let query = $state('');
    const categories = ['All', ...new Set(certificates.map((c) => c.category))];
    let filtered = $derived(certificates.filter((c) => (category === 'All' || c.category === category) && [c.title, c.organization, ...c.skills].some((v) => v.toLowerCase().includes(query.trim().toLowerCase()))).sort((a, b) => portfolioDate(b.date) - portfolioDate(a.date)));
    // The matching cards come forward on the drum.
    $effect(() => { board.certs = filtered.map((c) => certificates.indexOf(c)); return () => { board.certs = null; }; });
</script>

<SEO
    title="Certificates & Certifications - Jerome Andrew K"
    description="Professional certifications and achievements of Jerome Andrew K in cybersecurity, ethical hacking, AI, and web security."
    keywords="certificates, certifications, cybersecurity, ethical hacking, CEH, Jerome Andrew K"
    canonical="https://jerome.co.in/certificates"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Certificates" pageUrl="/certificates" />
<CredentialSchema credentials={[
    { name: 'Certified Ethical Hacker (CEH)', issuer: 'EC-Council', category: 'Professional Certification' },
    { name: 'TryHackMe Legend', issuer: 'TryHackMe', category: 'Platform Achievement' },
    { name: 'HackTheBox Pro Hacker', issuer: 'Hack The Box', category: 'Platform Achievement' },
    { name: 'Google Cybersecurity Certificate', issuer: 'Google', category: 'Professional Certification' },
    { name: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', category: 'Cloud Certification' },
    { name: 'CompTIA Security+', issuer: 'CompTIA', category: 'Professional Certification' }
]} />

<section class="drum" data-shot="drum">
    <h1>Certificates</h1>
    <p>{certificates.length} of them.<span class="mouse">{' '}Drag to spin.</span></p>
</section>

<section class="ledger" data-shot="ledger" data-side="left">
    <div class="solid">
        <div class="finder">
            <label>Search by title, organization or skill<input type="search" bind:value={query} /></label>
            <label>Category<select bind:value={category}>{#each categories as c}<option>{c}</option>{/each}</select></label>
            <p aria-live="polite">{filtered.length === certificates.length ? `All ${filtered.length}` : `${filtered.length} of ${certificates.length}`}, latest first</p>
        </div>
        <ol>
            {#each filtered as cert (cert.id)}
                <li>
                    <time>{cert.date}</time>
                    <div>
                        <h2>{cert.title}</h2>
                        <p class="facts">{cert.organization}. {cert.category}, {cert.level.toLowerCase()} level.</p>
                        <p>{cert.description}</p>
                        <p class="facts">{cert.skills.join(', ')}</p>
                        {#if cert.link}<a href={cert.link} target="_blank" rel="noreferrer" aria-label={`Verify certificate: ${cert.title}`}>Verify certificate</a>{/if}
                    </div>
                </li>
            {:else}
                <li class="none"><h2>No matching certificates</h2><p>Try another search or category.</p><button class="btn" onclick={() => { query = ''; category = 'All'; }}>Clear filters</button></li>
            {/each}
        </ol>
    </div>
</section>
