import type { SubjectId } from './site';

export interface Project {
  id: string;
  name: string;
  subject: SubjectId;
  what: string;
  points: string[];
  madeWith: string[];
  note?: string;
  code?: string;
  site?: string;
  /** Id of an article in src/content/writing. */
  article?: string;
  /** Files in public/media. An image alone is a screenshot; with a video it is the first frame. */
  image?: string;
  home?: boolean;
  video?: string;
}

const repo = (name: string) => `https://github.com/swayam5342/${name}`;

/** Shown in this order. The ones marked `home` also appear on the home page. */
export const PROJECTS: Project[] = [
  {
    id: 'plugit', name: 'PlugIt', subject: 'ai',
    what: 'Turns an API description into a small, safe set of tools for Claude, Cursor, VS Code and other AI clients.',
    points: [
      'Reads OpenAPI, Swagger, Postman, GraphQL and HAR browser captures.',
      'Read-only by default. Secrets come from the OS keyring or environment variables, and are masked everywhere.',
      'One local binary with no accounts, hosted backend or telemetry.',
    ],
    madeWith: ['Go', 'MCP'], code: repo('plugit'), site: 'https://plugit.swayam.li/', article: 'plugit', home: true, image: 'plugit-poster.jpg', video: 'plugit.mp4#t=9',
  },
  {
    id: 'tributary', name: 'Tributary', subject: 'backend',
    what: 'A self-hosted file manager that turns several Google Drive accounts into one pool of storage.',
    points: [
      'Files stay in your own Drive accounts. They stream through the server and are never stored on it.',
      'Large uploads pause, resume and recover from a lost connection.',
      'Folders can be encrypted before anything reaches Google.',
    ],
    madeWith: ['Go', 'React', 'PostgreSQL'], code: repo('tributary'), site: 'https://tributary.swayam.li/', home: true, image: 'tributary-poster.jpg', video: 'tributary.mp4#t=2',
  },
  {
    id: 'rootpath', name: 'rootpath', subject: 'security',
    what: 'Maps how a low-privileged Linux account could reach root, or an AWS identity could reach admin.',
    points: [
      'Joins sudo rules, SSH keys, instance roles and IAM policies into one graph and finds the cheapest route.',
      'Ranks the single changes that cut the most accounts off.',
      'Only reads. It never runs an exploit or changes anything.',
    ],
    madeWith: ['Go', 'AWS', 'Linux'], code: repo('rootpath'), site: 'https://github.swayam.li/rootpath/', article: 'rootpath', home: true, image: 'rootpath-explorer.png',
  },
  {
    id: 'syscallguard', name: 'SyscallGuard', subject: 'systems',
    what: 'Gives each Linux job a budget for expensive system calls, so one busy job slows itself down and not the whole machine.',
    points: [
      'Built on seccomp user notification, so it needs no kernel module, and no root for enforcement.',
      'Cheap calls stay inside the kernel. Costly ones are charged to the job, then allowed, held or rejected.',
      'Jobs can share by priority and borrow unused budget.',
    ],
    madeWith: ['C', 'Linux', 'seccomp'], code: repo('SGD'), site: 'https://sdg.swayam.li/', article: 'syscallguard', home: true, image: 'syscallguard.jpg',
  },
  {
    id: 'sandboxd', name: 'Sandboxd', subject: 'systems',
    what: 'A service that compiles and runs code you don’t trust, with a JSON API in front.',
    points: [
      'Isolates every run with NsJail: namespaces, cgroups, chroot and resource limits.',
      'Languages and build rules live in one YAML file.',
      'Filters compiler flags and applies limits per request.',
    ],
    madeWith: ['Go', 'NsJail', 'Docker'], code: repo('sandboxd'), site: 'https://sandboxd.swayam.li/', article: 'sandboxing-bugs', image: 'sandboxd.jpg',
  },
  {
    id: 'secfeed', name: 'Security News Feed', subject: 'security',
    what: 'A security news page that updates itself every two hours and puts the CVEs that matter at the top.',
    points: [
      'Pulls 12 news, vendor and advisory sources.',
      'Ranks CVEs by known exploitation, EPSS, CVSS and a watchlist.',
      'Groups duplicate stories, and serves a page, JSON and RSS from one Cloudflare Worker.',
    ],
    madeWith: ['TypeScript', 'Cloudflare Workers'], code: repo('secfeed'), site: 'https://secfeed.swayam.li/', image: 'secfeed.jpg',
  },
  {
    id: 'vulnscan', name: 'VulnScan', subject: 'security',
    what: 'A command line scanner that finds known holes in a project’s dependencies.',
    points: [
      'Reads Go, npm and Python lockfiles and checks every package against OSV.dev.',
      'Works out CVSS scores itself when an advisory has none.',
      'Writes a fix script for you to review. It never runs it.',
    ],
    madeWith: ['Go'], code: repo('vulnscan'),
  },
  {
    id: 'kargo', name: 'Kargo', subject: 'backend',
    what: 'The backend of a platform that deploys Docker-based apps to Kubernetes.',
    points: [
      'Sign-in with Google, GitHub or a local account.',
      'GitHub integration for repositories and deployments.',
      'Modules for sharing resources between tenants, monitoring and orchestration.',
    ],
    madeWith: ['TypeScript', 'Kubernetes', 'MongoDB'], note: 'A team project with GDSC VIT', code: repo('kargo-backend'),
  },
  {
    id: 'beacon', name: 'Beacon', subject: 'backend',
    what: 'An error tracker: apps report crashes to it, and it groups them and says when an old one comes back.',
    points: [
      'A client SDK, an ingest server and alerting.',
      'Groups matching errors into issues and spots regressions.',
      'Standard library only, with no outside packages.',
    ],
    madeWith: ['Go'], note: 'The code isn’t public',
  },
];

/** Smaller public repos, listed on the projects page. */
export const ALSO: { name: string; repo: string; what: string }[] = [
  { name: 'dnsr', repo: 'dnsr', what: 'A DNS resolver that starts at the root servers and validates DNSSEC, from scratch in Go.' },
  { name: 'pdftriage', repo: 'pdftriage', what: 'Checks a suspicious PDF without opening it.' },
  { name: 'sigmatest', repo: 'sigmatest', what: 'Runs Sigma detection rules against a log and shows what they catch.' },
  { name: 'isolab', repo: 'malwarelab', what: 'A self-hosted lab for defensive malware analysis.' },
  { name: 'malware-analysis', repo: 'malware-analysis', what: 'Static reverse-engineering reports on real malware.' },
  { name: 'jgateway', repo: 'reverse-proxy', what: 'A reverse proxy and API gateway with a middleware pipeline.' },
  { name: 'crawler', repo: 'crawler', what: 'A web crawler that respects robots.txt and backs off.' },
  { name: 'Folio', repo: 'Folio', what: 'Ask questions about your own documents and get cited answers.' },
  { name: 'bmgrep', repo: 'bmgrep', what: 'A browser extension that finds bookmarks by what they were about.' },
  { name: 'plugit-core', repo: 'plugit-core', what: 'The Go library inside PlugIt.' },
  { name: 'pong', repo: 'pong', what: 'Pong that boots with no operating system, in 16-bit assembly.' },
  { name: 'boid', repo: 'boid', what: 'A flocking simulation in Go.' },
  { name: 'ls', repo: 'ls', what: 'GNU ls for every platform, using only Go’s standard library.' },
  { name: 'hardware', repo: 'hardware', what: 'Four circuit boards, from KiCad to firmware.' },
  { name: 'kvetch', repo: 'kvetch', what: 'Runs small Llama-style language models on the command line or in the browser, using only Go’s standard library.' },
];
