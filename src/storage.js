import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';

const folder = 'MyN Builds';
const file = folder + '/characters.json';

async function ensurePermission() {
  if (!Capacitor.isNativePlatform()) return true;
  let status = await Filesystem.checkPermissions();
  if (status.publicStorage !== 'granted') status = await Filesystem.requestPermissions();
  return status.publicStorage === 'granted';
}

export async function loadSharedCharacters() {
  if (!Capacitor.isNativePlatform()) return { supported: false, characters: null };
  if (!(await ensurePermission())) return { supported: true, permissionRequired: true, characters: null };
  try {
    const result = await Filesystem.readFile({ path: file, directory: Directory.Documents, encoding: Encoding.UTF8 });
    const parsed = JSON.parse(result.data);
    const characters = Array.isArray(parsed) ? parsed : parsed?.format === 'myn-builds-shared' && Array.isArray(parsed.characters) ? parsed.characters : null;
    if (!characters) throw new Error('Backup compartilhado inválido.');
    return { supported: true, characters };
  } catch (error) {
    if (error?.message?.includes('inválido')) throw error;
    return { supported: true, characters: null };
  }
}

let writeQueue = Promise.resolve();
export function saveSharedCharacters(characters) {
  const snapshot = JSON.stringify({ format: 'myn-builds-shared', version: 1, updatedAt: new Date().toISOString(), characters }, null, 2);
  writeQueue = writeQueue.then(async () => {
    if (!Capacitor.isNativePlatform()) return { supported: false, saved: false };
    if (!(await ensurePermission())) return { supported: true, saved: false, permissionRequired: true };
    await Filesystem.mkdir({ path: folder, directory: Directory.Documents, recursive: true }).catch(() => {});
    await Filesystem.writeFile({ path: file, directory: Directory.Documents, encoding: Encoding.UTF8, data: snapshot });
    return { supported: true, saved: true };
  });
  return writeQueue;
}

export async function requestSharedStorageAccess() {
  if (!Capacitor.isNativePlatform()) return { supported: false, granted: false };
  const status = await Filesystem.requestPermissions();
  return { supported: true, granted: status.publicStorage === 'granted' };
}
