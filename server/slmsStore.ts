import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_SLMS_SEED_DATA } from '../src/data/slmsSeed.ts';
import type { SlmsStoreData } from '../src/types/slms.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'slms-store.json');

let memoryFallbackStore: SlmsStoreData | null = null;

function isValidStore(parsed: unknown): parsed is SlmsStoreData {
  if (!parsed || typeof parsed !== 'object') return false;
  const p = parsed as SlmsStoreData;
  return (
    Array.isArray(p.courses) &&
    Array.isArray(p.events) &&
    Array.isArray(p.electives) &&
    Array.isArray(p.clubs) &&
    Boolean(p.student) &&
    !p.student.studentCode.startsWith('CSU-') &&
    !p.student.photoUrl.startsWith('/src/')
  );
}

export function readSlmsStore(): SlmsStoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const fresh = structuredClone(INITIAL_SLMS_SEED_DATA);
      fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf-8');
      memoryFallbackStore = fresh;
      return fresh;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!isValidStore(parsed)) {
      throw new Error('Invalid or stale SLMS store schema');
    }
    memoryFallbackStore = parsed;
    return parsed;
  } catch {
    if (!memoryFallbackStore) {
      memoryFallbackStore = structuredClone(INITIAL_SLMS_SEED_DATA);
    }
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_PATH, JSON.stringify(memoryFallbackStore, null, 2), 'utf-8');
    } catch {
      // Read-only container filesystem: serve from memory cleanly
    }
    return memoryFallbackStore;
  }
}

export function writeSlmsStore(data: SlmsStoreData): void {
  memoryFallbackStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Read-only container filesystem: keep updated state in memory
  }
}
