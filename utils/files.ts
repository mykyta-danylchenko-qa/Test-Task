import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Download } from '@playwright/test';

export interface TestFile {
  name: string;
  path: string;
  mimeType: string;
}

const filesDir = path.join(__dirname, '..', 'test-data', 'files');

export const testFiles = {
  textAttachment: {
    name: 'qa-attachment.txt',
    path: path.join(filesDir, 'qa-attachment.txt'),
    mimeType: 'text/plain',
  },
} satisfies Record<string, TestFile>;

export async function readTestFile(file: TestFile): Promise<Buffer> {
  return readFile(file.path);
}

export async function readDownload(download: Download): Promise<Buffer> {
  return readFile(await download.path());
}
