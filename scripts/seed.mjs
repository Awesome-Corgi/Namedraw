#!/usr/bin/env node
/**
 * One-time seed for the family Secret Santa.
 *
 * Usage:
 *   npm run seed -- https://your-site.pages.dev
 *
 * Creates the event and its people through the public API, then prints the
 * receiving link, the organizer link and the organizer key. Run it once.
 */
const ORIGIN = (process.argv[2] ?? '').replace(/\/+$/, '');

if (!/^https?:\/\//.test(ORIGIN)) {
  console.error('Pass the site origin, for example: npm run seed -- https://namedraw.pages.dev');
  process.exit(1);
}

const EVENT = {
  title: 'HI-CA Secret Santa 2026',
  details: 'Gifts around $50 · Friday 25 December 2026 · Re-gifts and new-to-them gifts welcome',
  names: [
    'Ratna',
    'Alerk',
    'Callie',
    'Dennis',
    'Dev',
    'Dharini',
    'Doug',
    'Katie',
    'Kiran'
  ].join('\n')
};

const response = await fetch(`${ORIGIN}/api/events`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(EVENT)
});

const text = await response.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  body = null;
}

if (!response.ok || !body?.slug) {
  console.error(`Could not create the event (HTTP ${response.status}).`);
  console.error(body?.error ?? text.slice(0, 300) ?? 'No response body.');
  process.exit(1);
}

console.log('');
console.log(`  ${body.title}`);
console.log(`  ${body.details ?? ''}`);
console.log(`  ${body.participants} people: ${EVENT.names.replace(/\n/g, ', ')}`);
console.log('');
console.log('  Receiving link (send to everyone):');
console.log(`  ${ORIGIN}/e/${body.slug}`);
console.log('');
console.log('  Organizer link (keep private):');
console.log(`  ${ORIGIN}/o/${body.slug}`);
console.log('');
console.log('  Organizer key (paste once on the organizer page):');
console.log(`  ${body.organizerToken}`);
console.log('');
console.log('  Next: open the organizer link, paste the key, run the draw.');
console.log('');
