import { env } from 'cloudflare:workers';

export function getDatabase(): D1Database {
  if (!env.DB) throw new Error('Cloudflare D1 binding `DB` is unavailable.');
  return env.DB;
}

export function getFileStore(): R2Bucket {
  if (!env.FILES) throw new Error('Cloudflare R2 binding `FILES` is unavailable.');
  return env.FILES;
}
