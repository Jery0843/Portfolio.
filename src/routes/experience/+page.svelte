<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import { personalInfo } from '$lib/content/home';
    import { experiences } from '$lib/content/experience';
</script>

<SEO
    title="Professional Experience - Jerome Andrew K"
    description="Professional experience and internships of Jerome Andrew K in data analytics, web development, and cybersecurity."
    keywords="experience, internship, data analytics, web development, Jerome Andrew K, professional journey"
    canonical="https://jerome.co.in/experience"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Experience" pageUrl="/experience" />

<section class="tunnel" data-shot="tunnel">
    <h1>Experience</h1>
    <p>Building expertise through hands-on experience.</p>
</section>

{#each experiences as job, i}
    <article class="gate" data-shot={`gate${i}`}>
        <div class="gate-who">
            <h2>{job.company}</h2>
            <p class="lede">{job.position}</p>
            <p class="facts">{job.duration}<br />{job.location}<br />{job.type}</p>
        </div>
        <div class="gate-what">
            <h3>What I did</h3>
            <ul class="points">{#each job.achievements as line}<li>{line}</li>{/each}</ul>
            <h3>Skills used</h3>
            <p>{job.skills.join(', ')}</p>
            <h3>Impact</h3>
            <p>{job.impact}</p>
        </div>
    </article>
{/each}

<section class="exit" data-shot="exit">
    <h2>{personalInfo.status}</h2>
    <a class="btn solid-btn" href="/contact">Get in touch</a>
</section>
