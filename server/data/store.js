import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FIRM_CONTACT,
  INITIAL_ADVOCATES,
  INITIAL_CASES,
  INITIAL_GUIDES,
  INITIAL_PACKAGES,
  INITIAL_PRACTICE_AREAS,
  INITIAL_QUESTIONS,
} from '../../src/data/mockDatabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

function getDefaultState() {
  return {
    practiceAreas: INITIAL_PRACTICE_AREAS,
    advocates: INITIAL_ADVOCATES,
    packages: INITIAL_PACKAGES,
    questions: INITIAL_QUESTIONS,
    guides: INITIAL_GUIDES,
    cases: INITIAL_CASES,
    consultations: [],
    inquiries: [],
    assistantChats: [],
  };
}

export function readStore() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = getDefaultState();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultState(),
      ...parsed,
      // Always keep latest firm roster/offices synced with code updates
      practiceAreas: INITIAL_PRACTICE_AREAS,
      advocates: INITIAL_ADVOCATES,
      packages: INITIAL_PACKAGES,
      guides: INITIAL_GUIDES,
    };
  } catch {
    return getDefaultState();
  }
}

export function writeStore(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist store:', err.message);
  }
}

export { FIRM_CONTACT };
