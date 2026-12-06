/**
 * Guard against resolving the local data store into a transient build directory.
 *
 * The standalone server chdir()s into .next/standalone, so a relative
 * LOCAL_DATA_DIR would silently resolve there and be deleted by the next build.
 * This is a pure function so it can be unit-tested without importing the store
 * (which pulls in mongodb and is not runnable by plain node).
 */
export function assertSafeDataDir(cwd, localDataDir) {
  if (!localDataDir && /[\\/]\.next[\\/]standalone/.test(cwd)) {
    throw new Error(
      "refusing to use a relative LOCAL_DATA_DIR from the standalone build; set LOCAL_DATA_DIR to an absolute path"
    );
  }
}
