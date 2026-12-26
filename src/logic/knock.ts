/** The rules of Port Knock: each round adds one port to the end of the same knock. */
export const PORTS = [22, 25, 53, 80, 110, 143, 443, 993, 8080];
export const longer = (knock: number[], random: () => number) => [...knock, Math.floor(random() * PORTS.length)];
/** Milliseconds each port stays lit. */
export const lit = (length: number) => Math.max(210, 520 - length * 28);
