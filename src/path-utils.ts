import path from "node:path";

export function resolveFromBase(baseDir: string, candidate: string): string {
  return path.isAbsolute(candidate) ? candidate : path.resolve(baseDir, candidate);
}

export function relativePath(fromDir: string, targetPath: string): string {
  const relative = path.relative(fromDir, targetPath);
  return relative.length > 0 ? relative : ".";
}
