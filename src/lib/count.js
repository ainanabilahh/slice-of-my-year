import { loadCounted, saveCounted } from './storage.js';

// Adds this browser to the number of people who made a cake, once. Nothing about the cake is sent,
// and the page works the same when it fails.
export async function countMe() {
  if (loadCounted()) return;
  saveCounted(true);
  try {
    const { status } = await fetch('/count', { method: 'POST', keepalive: true });
    if (status !== 204) saveCounted(false); // try again with the next cake
  } catch {
    saveCounted(false);
  }
}
