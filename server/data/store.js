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
const DB_PATH = process.env.DATA_FILE || path.join(__dirname, 'db.json');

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
    lawyerConsultations: [],
    emailOutbox: [],
  };
}

export function readStore() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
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
  } catch (error) {
    // Never silently overwrite existing requests when a store cannot be read.
    throw new Error('Unable to read the request store.', { cause: error });
  }
}

export function writeStore(data) {
  const temporaryPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(temporaryPath, DB_PATH);
}

export { FIRM_CONTACT };
