import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import { configureEmailDirectory } from './configure-email.mjs';
import { normalizeSender } from '../server/config.js';

test('repairs legacy example credentials and duplicated sender without losing private settings', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dk-config-'));
  try {
    fs.writeFileSync(path.join(folder,'.env.example'), 'INTAKE_EMAIL=hetukp12@gmail.com\nRESEND_API_KEY=re_fake_test_key\nEMAIL_FROM=EMAIL_FROM="DK Associated <onboarding@resend.dev>"\n');
    fs.writeFileSync(path.join(folder,'.env'), 'PORT=5001\nGEMINI_API_KEY=fake-preserved\n');
    assert.equal(configureEmailDirectory(folder).configured,true);
    const repaired = dotenv.parse(fs.readFileSync(path.join(folder,'.env')));
    assert.equal(repaired.RESEND_API_KEY,'re_fake_test_key');
    assert.equal(repaired.EMAIL_FROM,'DK Associated <onboarding@resend.dev>');
    assert.equal(repaired.INTAKE_EMAIL,'hetukp12@gmail.com');
    assert.equal(repaired.GEMINI_API_KEY,'fake-preserved');
    assert.equal(repaired.PORT,'5001');
    assert.equal(dotenv.parse(fs.readFileSync(path.join(folder,'.env.example'))).RESEND_API_KEY,'');
    const first = fs.readFileSync(path.join(folder,'.env'),'utf8');
    configureEmailDirectory(folder);
    assert.equal(fs.readFileSync(path.join(folder,'.env'),'utf8'),first);
    assert.equal(normalizeSender('EMAIL_FROM="DK Associated <onboarding@resend.dev>"'),'DK Associated <onboarding@resend.dev>');
  } finally { fs.rmSync(folder,{recursive:true,force:true}); }
});
