/**
 * Decides in one step, for every replica, which code a sign-in gets
 * (`claimSignInCode`). `KEYS`: the mails and the code of the lane
 * (`signInCodeKeysOf`), then the mails that limits a day count, for a known
 * browser only. `ARGV`: the hash of the new code; in milliseconds the first
 * pause, the longest pause, how long a code is shared and a day; how many
 * mails go out before the pauses grow; `1` when a used code is replaced
 * within the pause; the limits a day. Answers `{ outcome, codeHash, waitMs }`
 * with the outcome `new`, `shared`, `code_pause` or `full` (a limit a day) and
 * how long until the address can get the next mail.
 *
 * Nothing here may show a stranger that an address can sign in. Only such an
 * address has a used code (empty): until the time it would have been shared,
 * its place answers like a code that is out, with a new mail that lengthens
 * no pause. And only such addresses count for the limit of the installation,
 * so this script does not know it (`countSignInCode`). A known browser may
 * know: there a used code only ends the pause, as long as the pauses do not
 * grow yet, and a full limit is refused. A single mail is forgotten after the
 * longest pause already, which allows no more mails a day and keeps little for
 * the many addresses somebody may invent.
 */
export const CLAIM_SIGN_IN_CODE_SCRIPT = `
local time = redis.call('TIME')
local now = time[1] * 1000 + math.floor(time[2] / 1000)
local first, longest, shared, day = tonumber(ARGV[2]), tonumber(ARGV[3]), tonumber(ARGV[4]), tonumber(ARGV[5])
local free, replacesUsed = tonumber(ARGV[6]), ARGV[7] == '1'
local function pauseAfter(count)
  return math.ceil(math.max(first, math.min(longest, first * 4 ^ math.max(0, count - free))))
end
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - day)
local mails = redis.call('ZCARD', KEYS[1])
local code = redis.call('GET', KEYS[2])
local isUsed = code == ''
local fullFor = 0
for index = 3, #KEYS do
  redis.call('ZREMRANGEBYSCORE', KEYS[index], '-inf', now - day)
  if redis.call('ZCARD', KEYS[index]) >= tonumber(ARGV[index + 5]) then
    fullFor = math.max(fullFor, redis.call('ZRANGE', KEYS[index], 0, 0, 'WITHSCORES')[2] + day - now)
  end
end
local wait = 0
if mails > 0 then
  wait = redis.call('ZRANGE', KEYS[1], -1, -1, 'WITHSCORES')[2] + pauseAfter(mails) - now
  if isUsed and not replacesUsed and mails < free then wait = 0 end
end
local nextIn = math.ceil(math.max(wait, fullFor))
if nextIn > 0 then
  if code and not isUsed then return { 'shared', code, nextIn } end
  if isUsed and replacesUsed then
    redis.call('SET', KEYS[2], ARGV[1], 'KEEPTTL')
    return { 'new', ARGV[1], nextIn }
  end
  return { wait > 0 and 'code_pause' or 'full', '', nextIn }
end
redis.call('ZADD', KEYS[1], now, now)
redis.call('PEXPIRE', KEYS[1], mails == 0 and math.max(first, longest) or day)
redis.call('SET', KEYS[2], ARGV[1], 'PX', shared)
return { 'new', ARGV[1], pauseAfter(mails + 1) }
`;
