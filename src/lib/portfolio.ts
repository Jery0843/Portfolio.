import { projects } from './content/projects';
import { portfolioDate } from './utils/dates';

export type Project = (typeof projects)[number];
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const isCtf = (p: Project) => p.category === 'Capture The Flag';

// Same order as the screens in the server aisle.
const order = ['JTorrent', 'TorForge', 'SecureHive', 'Kali Secure Notepad', 'Patient No-Show Predictor', 'HackTheBox & TryHackMe Labs'];
export const builds = order.flatMap((title) => projects.filter((p) => p.title === title));
// The five processors on the home board.
export const featured = builds.filter((p) => p.title !== 'TorForge');

// Headline figure per CTF, taken from each record's own overview and achievements.
const results: Record<string, [string, string]> = {
    'OffSec CTF – Echo Response (2025)': ['#236', 'of 4,267 participants'],
    'BuckeyeCTF 2025': ['#279', '460 points'],
    'Iran Tech Olympics CTF 2025': ['#129', 'of 669 teams'],
    'RSTCON 2025 CTF': ['#264', '359 points'],
    'm0leCon CTF 2026 Teaser': ['#468', '50 points'],
    'Hack The Boo CTF 2025': ['15/23', 'challenges solved'],
    'QnQSec CTF 2025': ['#247', '550 points'],
    'Holmes CTF 2025': ['46/65', 'challenges solved']
};
export const ctfs = projects.filter(isCtf).sort((a, b) => portfolioDate(b.duration) - portfolioDate(a.duration)).map((p) => ({ ...p, result: results[p.title] }));
export const ranked = ctfs.filter((c) => c.result);
