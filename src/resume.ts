/**
 * Everything on the résumé page. The page has two versions: a one-page résumé and a longer CV.
 * Anything marked `cv`, and every line under `more`, shows only in the CV.
 * The downloads on the page are separate files, public/swayam-prakash-yadav-cyber.pdf and -sde.pdf. Replace those by hand.
 * `npm run pdf` prints this page itself to two other files, which nothing links to.
 */
export const ROLE = 'Cyber security student | Backend and systems';
export const SUMMARY = 'Third-year computer science student building backend services and security tools, mostly in Go: sandboxes, attack path mapping and safe tools for AI. Eight pull requests merged into other people’s open source projects.';

export const EDUCATION = [
  { what: 'B.Tech in Computer Science (Cyber Security)', where: 'VIT Vellore', when: 'Jun 2024 – Jun 2028', grade: 'CGPA 8.97' },
  { what: 'BS in Data Science and Applications', where: 'IIT Madras, online', when: 'Mar 2024 – Present', grade: 'CGPA 7.52' },
];

export interface Entry {
  name: string;
  about: string;
  link?: string;
  points: string[];
  more?: string[];
  tools?: string;
  cv?: boolean;
}

export const WORK: Entry[] = [
  {
    name: 'PlugIt', about: 'Turns any API into tools for AI clients', link: 'https://plugit.swayam.li/',
    points: [
      'Built a Go program that turns OpenAPI, Postman, GraphQL and HAR files into MCP servers for AI clients.',
      'Made it safe by default: read-only, no private networks, and secrets kept in the OS keyring and always masked.',
      'Released it for Windows, macOS and Linux through Homebrew and Scoop.',
    ],
    more: [
      'Added a terminal interface for picking and renaming tools, with a live count of the tokens they use.',
      'Moved the engine into plugit-core, a Go library that other programs can use.',
    ],
    tools: 'Go, MCP, OpenAPI, GraphQL, OAuth2',
  },
  {
    name: 'Tributary', about: 'Self-hosted file manager that pools Google Drive accounts', link: 'https://tributary.swayam.li/',
    points: [
      'Streams files through the server without storing them, and resumes large uploads after a lost connection.',
      'Encrypts Google tokens with AES-256-GCM, and can encrypt chosen folders before anything reaches Google.',
    ],
    tools: 'Go, React, PostgreSQL, Docker',
  },
  {
    name: 'rootpath', about: 'Attack path mapper for Linux and AWS, in Go', link: 'https://github.swayam.li/rootpath/',
    points: [
      'Links sudo rules, SSH keys and IAM policies into one graph, then finds the cheapest route to root or AWS admin.',
      'Ranks the single changes that cut off the most accounts. It only reads, and never runs an exploit.',
    ],
    more: [
      'Links several hosts into one map by matching SSH key fingerprints.',
      'Maps known IAM escalations to MITRE ATT&CK, and says when a step depends on a condition it can’t check.',
    ],
    tools: 'Go, AWS IAM, EC2, Linux',
  },
  {
    name: 'SyscallGuard', about: 'System call budgets for Linux jobs. Group project, Operating Systems course', link: 'https://sdg.swayam.li/',
    points: [
      'Charges jobs for costly system calls and delays or rejects them, so a busy job only slows itself.',
      'Written in C on seccomp user notification, so it needs no kernel module, and no root to enforce budgets.',
    ],
    more: [
      'Measured real costs with bpftrace. An fsync cost 75 times the first estimate.',
      'Lets jobs share by priority and borrow unused budget, with limits on how much each can owe.',
    ],
    tools: 'C, seccomp, bpftrace, Python',
  },
  {
    name: 'Sandboxd', about: 'Service that compiles and runs untrusted code', link: 'https://sandboxd.swayam.li/',
    points: [
      'Go service that runs 8 languages over REST. Each run gets namespaces, cgroups, a chroot and no network.',
      'Defines every language, limit and compiler rule in one YAML file.',
    ],
    more: ['Filters compiler flags, applies limits per request and protects the API with a key.'],
    tools: 'Go, NsJail, Docker, REST',
  },
  {
    name: 'Kargo', about: 'Deployment platform backend. Team project, GDG VIT', link: 'https://github.com/GDGVIT/kargo-backend',
    points: [
      'Implemented sign-in with Google, GitHub and local accounts, and linked GitHub repositories to Docker builds.',
    ],
    more: ['Contributed modules for sharing resources between tenants, monitoring and deployment.'],
    tools: 'TypeScript, Kubernetes, Docker, MongoDB, OAuth2',
  },
  {
    name: 'Nexus Android banking trojan', about: 'Static malware analysis', link: '/writing/nexus-android-banker/',
    points: ['Took apart a two-stage trojan aimed at Indian bank users. Published its indicators and YARA rules.'],
  },
  {
    name: 'dnsr', about: 'DNS resolver written from scratch', link: 'https://github.com/swayam5342/dnsr', cv: true,
    points: [
      'Resolves names from the root servers down and validates DNSSEC, using only Go’s standard library.',
      'Tested with 1,000,000 random and mutated packets without a crash.',
    ],
    tools: 'Go, DNSSEC, DNS over TLS',
  },
  {
    name: 'Security News Feed', about: 'Security news and CVEs, refreshed every two hours', link: 'https://secfeed.swayam.li/', cv: true,
    points: ['Ranks CVEs by known exploitation, EPSS, CVSS and a watchlist, and groups duplicate stories.'],
    tools: 'TypeScript, Cloudflare Workers',
  },
  {
    name: 'VulnScan', about: 'Command line dependency scanner', link: 'https://github.com/swayam5342/vulnscan', cv: true,
    points: ['Checks Go, npm and Python lockfiles against OSV.dev and suggests a fix for each finding.'],
    tools: 'Go',
  },
  {
    name: 'Beacon', about: 'Error tracker with a client SDK and alerts', cv: true,
    points: ['Groups matching crashes into issues and spots when a fixed one comes back, using only Go’s standard library.'],
    tools: 'Go',
  },
];

export const OPEN_SOURCE: Entry[] = [
  {
    name: '9Drive', about: '7 merged pull requests, Nov 2026', link: 'https://github.com/zenhosta/9drive/pulls?q=is%3Apr+author%3Aswayam5342+is%3Amerged',
    points: ['Stopped every uploaded file from being editable by anyone with its link, limited system routes to admins, and stopped the API from leaking internal errors.'],
    more: ['Fixed a crash on malformed uploads, made deleted folders go to Trash instead of being erased, and kept Docker ports off the network by default.'],
  },
  {
    name: 'libopenapi', about: '1 merged pull request, Nov 2026', link: 'https://github.com/pb33f/libopenapi/pull/707',
    points: ['Fixed a crash in this Go OpenAPI library that callers had no way to recover from.'],
  },
];

export const COMMUNITY: Entry[] = [
  { name: 'Google Developer Groups, VIT Vellore', about: 'Senior member', points: ['Helps write the question banks used in recruitment.'] },
];

export const SKILLS = [
  { name: 'Languages', items: ['Go', 'Python', 'TypeScript', 'JavaScript', 'C', 'C++', 'SQL'] },
  { name: 'Backend', items: ['FastAPI', 'Flask', 'Express.js', 'Gin', 'REST', 'OAuth2', 'Webhooks'] },
  { name: 'Data', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis'] },
  { name: 'Infrastructure', items: ['Docker', 'Kubernetes (basics)', 'AWS', 'Cloudflare Workers', 'GitHub Actions', 'Nginx', 'Linux', 'Celery'] },
  { name: 'Security', items: ['Threat detection', 'Log analysis', 'Reverse engineering', 'Defensive security'] },
  { name: 'AI and automation', items: ['Google GenAI', 'Pydantic AI', 'LLM workflows', 'MCP'] },
];
export const CERTIFICATES = [
  { what: 'AWS Cloud Foundations Training', who: 'Amazon Web Services', when: '2026', pdf: '/pdf/aws_cloud_foundations_training.pdf', check: 'https://www.credly.com/go/8tHwuAHQ' },
  { what: 'Networking Basics', who: 'Cisco Networking Academy', when: 'Oct 2026', pdf: '/pdf/networking_basics.pdf', check: 'https://www.netacad.com/recognitions/verify/a407bbd6-e954-43b6-a451-bf00063e0009' },
  { what: 'Foundations of Log Analysis for Cyber Defense', who: 'Red Team Leaders', when: 'Jan 2026', pdf: '/pdf/red_team_leaders_log_analysis.pdf', check: 'https://courses.redteamleaders.com/completion/739bbd1a425e3b56' },
  { what: 'Introduction to Cybersecurity', who: 'Cisco Networking Academy', when: 'Jan 2026', pdf: '/pdf/cisco_intro_to_cyber.pdf' },
];
