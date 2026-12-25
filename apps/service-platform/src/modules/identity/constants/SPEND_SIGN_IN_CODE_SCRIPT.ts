/**
 * Uses a code up (`spendSignInCode`). `KEYS`: the mark of the used code, then
 * the codes of both lanes of the address. `ARGV`: the hash of the code and
 * how long the mark stays, in milliseconds. Answers `1` for the first use and
 * `0` for every other. The place of the code stays, empty, for as long as the
 * code would have been shared (`CLAIM_SIGN_IN_CODE_SCRIPT`).
 */
export const SPEND_SIGN_IN_CODE_SCRIPT = `
if not redis.call('SET', KEYS[1], '1', 'NX', 'PX', ARGV[2]) then return 0 end
for index = 2, #KEYS do
  if redis.call('GET', KEYS[index]) == ARGV[1] then redis.call('SET', KEYS[index], '', 'KEEPTTL') end
end
return 1
`;
