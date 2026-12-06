const normalize = (value) => {
  if (!value || typeof value !== 'string') return '';
  return value.trim().toLowerCase();
};

const useAppType = () => {
  // NEXT_PUBLIC_* vars are inlined at build time, so this is a pure
  // constant — no effect/state needed (was: useState + useEffect setState).
  const envValue = process.env.NEXT_PUBLIC_APP_TYPE;
  return normalize(envValue) === 'artist website';
};

export default useAppType;


