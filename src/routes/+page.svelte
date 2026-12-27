<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import StructuredData from '$lib/components/StructuredData.svelte';
    import { personalInfo, skills, navigationLinks } from '$lib/content/home';
    import { featured, slug } from '$lib/portfolio';
</script>

<SEO title="Jerome Andrew K - Cybersecurity Expert & Ethical Hacker | Portfolio" description="Welcome to Jerome Andrew K's portfolio. Cybersecurity expert specializing in ethical hacking, penetration testing, network security, and full-stack development. Explore my projects and expertise." canonical="https://jerome.co.in" datePublished="2024-01-01" dateModified="2026-10-09" />
<StructuredData type="person" />
<StructuredData type="website" />
<BreadcrumbSchema pageName="Home" pageUrl="https://jerome.co.in" />

<section class="hero" data-shot="hero">
    <h1>{personalInfo.name}</h1>
    <p>{personalInfo.title}. Click the shield to attack it.</p>
</section>

<section class="scene" data-shot="inside" data-side="right">
    <div class="plate solid">
        <h2>I look for the way in before someone else does</h2>
        <p>Cybersecurity researcher and penetration tester with a passion for ethical hacking and secure development. I specialize in finding vulnerabilities and building defensive solutions to protect digital infrastructure.</p>
        <p class="facts">{personalInfo.location}. {personalInfo.status}.</p>
        <a class="btn" href="/about">More about me</a>
    </div>
</section>

{#each featured as project, i}
    <section class="scene" data-shot={`chip${i}`} data-side={i % 2 ? 'right' : 'left'}>
        <div class="plate solid">
            <h2>{project.title}</h2>
            <p>{project.overview}</p>
            <a class="btn" href={`/projects#${slug(project.title)}`}>See the project</a>
        </div>
    </section>
{/each}

<section class="scene" data-shot="flank" data-side="left">
    <div class="plate solid">
        <h2>What I'm strongest at</h2>
        <ul class="levels">{#each skills as skill}<li><span>{skill.name}</span><b>{skill.level}%</b></li>{/each}</ul>
        <a class="btn" href="/skills">See every skill</a>
    </div>
</section>

<section class="closing" data-shot="top">
    <h2>Ready to work together?</h2>
    <p>Let's discuss your cybersecurity needs or development projects.</p>
    <ul class="ways">{#each navigationLinks as link}<li><a href={link.url} target={link.url.startsWith('http') ? '_blank' : undefined} rel={link.url.startsWith('http') ? 'noreferrer' : undefined}><b>{link.name}</b><span>{link.description}</span></a></li>{/each}</ul>
</section>
