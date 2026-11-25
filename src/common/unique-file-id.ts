/**
 * Unique id for an uploaded file name.
 * OLD code used `(new Date()).getTime()` inside a loop, so two files handled in the same millisecond got the SAME path and one
 * overwrote the other (DB rows then pointed at the wrong document). This adds a per-process counter and a random part.
 */
let counter = 0;
export function uniqueFileId(): string {
  counter = (counter + 1) % 1000000;
  return Date.now() + '_' + counter + '_' + Math.floor(Math.random() * 1000);
}
