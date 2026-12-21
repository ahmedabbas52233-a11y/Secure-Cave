// Uniform random integer in [0, n): rejection sampling, so no value is more likely than another.
// `value % n` alone is biased when 2^32 is not a multiple of n.
export function randomIndex(n) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError("n must be an integer from 1 to 2^32");
  const limit = 2 ** 32 - (2 ** 32 % n); // largest multiple of n that fits in 32 bits
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % n;
}
