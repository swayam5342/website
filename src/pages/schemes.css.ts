import { rule, SCHEMES } from '../schemes';

/** Screens only, so a printed page keeps the print colours. */
export const GET = () => new Response(`@media screen {\n${SCHEMES.map(rule).join('\n')}\n}\n`, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
