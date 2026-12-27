import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_DB_DIR = path.resolve(
  fileURLToPath(new URL("../../db", import.meta.url)),
);

function dbDir() {
  return process.env.DB_DIR
    ? path.resolve(process.env.DB_DIR)
    : DEFAULT_DB_DIR;
}

function filePath(name: string) {
  return path.join(dbDir(), `${name}.json`);
}

/** Serialize writes so two POST requests cannot clobber the same JSON file. */
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function readJson<T>(name: string): Promise<T> {
  const raw = await readFile(filePath(name), "utf8");
  return JSON.parse(raw) as T;
}

export async function writeJson<T>(name: string, data: T): Promise<T> {
  return enqueueWrite(async () => {
    await mkdir(dbDir(), { recursive: true });
    await writeFile(filePath(name), `${JSON.stringify(data, null, 2)}\n`, "utf8");
    return data;
  });
}

export async function updateJson<T>(
  name: string,
  updater: (current: T) => T | Promise<T>,
): Promise<T> {
  return enqueueWrite(async () => {
    const current = await readJson<T>(name);
    const next = await updater(current);
    await mkdir(dbDir(), { recursive: true });
    await writeFile(filePath(name), `${JSON.stringify(next, null, 2)}\n`, "utf8");
    return next;
  });
}
