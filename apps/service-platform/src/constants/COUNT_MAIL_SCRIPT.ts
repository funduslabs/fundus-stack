/**
 * Counts a mail against limits a day, all or none (`countMail`). `KEYS`: the
 * mails of each limit, a sorted set by time. `ARGV`: the ID of the mail, a day
 * in milliseconds, then the limit of each key. Answers `{ count, waitMs }`: how
 * many mails the first limit has with this one, or `0` and how long until the
 * full limits have room again.
 */
export const COUNT_MAIL_SCRIPT = `
local time = redis.call('TIME')
local now = time[1] * 1000 + math.floor(time[2] / 1000)
local day = tonumber(ARGV[2])
local wait = 0
for index, key in ipairs(KEYS) do
  redis.call('ZREMRANGEBYSCORE', key, '-inf', now - day)
  if redis.call('ZCARD', key) >= tonumber(ARGV[index + 2]) then
    wait = math.max(wait, redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')[2] + day - now)
  end
end
if wait > 0 then return { 0, math.ceil(wait) } end
for _, key in ipairs(KEYS) do
  redis.call('ZADD', key, now, ARGV[1])
  redis.call('PEXPIRE', key, day)
end
return { redis.call('ZCARD', KEYS[1]), 0 }
`;
