// While the game is closed the backend repeats its inventory payload every
// 30 s; keeping the previous object when the new one says the same avoids
// re-rendering everything built on it for no reason.
// Shortcut: compares JSON text, so the same data in another key order counts
// as changed — fine here since these payloads come straight from one serializer.
export function keepIfSame<T>(prev: T, next: T): T {
  return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
}
