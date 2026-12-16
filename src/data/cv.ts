import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { profile } from './profile';

// Compute links after CV sync at build time. Keep profile paths stable for the sync script.
export const cvLinks = profile.cv.map((edition) => {
  const pdf = readFileSync(join('public', edition.href));
  const version = createHash('sha256').update(pdf).digest('hex').slice(0, 12);
  return { ...edition, href: `${edition.href}?v=${version}` };
});
