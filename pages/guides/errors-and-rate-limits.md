---
title: Errors and rate limits
description: Catch the errors Discord returns and let Eris handle rate limits
group: Guides
order: 9
---

# Errors and rate limits

## Request errors

Every method that calls Discord returns a promise. When Discord refuses the request, the promise rejects with a [`DiscordRESTError`](/discordresterror). Its `code` is Discord's [JSON error code](https://discord.com/developers/docs/topics/opcodes-and-status-codes#json-json-error-codes):

```js
const { DiscordRESTError } = require("@zygout/eris");

try {
  await bot.createMessage(channelID, "Hello");
} catch (err) {
  if (err instanceof DiscordRESTError && err.code === 50013) {
    console.warn("Missing permissions in", channelID);
  } else {
    throw err;
  }
}
```

| Code | Meaning |
| --- | --- |
| `10003` | Unknown channel |
| `10008` | Unknown message: it was deleted |
| `10062` | Unknown interaction: you answered after 3 seconds, or twice |
| `50001` | Missing access: the bot cannot see the channel |
| `50007` | Cannot send messages to this user: DMs closed, or no shared server |
| `50013` | Missing permissions |
| `50035` | Invalid form body: `err.message` lists each invalid field |

When Discord answers with an HTTP error and no JSON body, such as a `502`, the promise rejects with a [`DiscordHTTPError`](/discordhttperror) whose `code` is the HTTP status.

> [!WARNING]
> Always handle the promises you start, with `await` in a `try` block or with `.catch()`. An unhandled rejection stops the process in recent Node.js versions.

## Gateway errors

Connection problems are emitted as `error` events, with the ID of the shard. Eris reconnects on its own, so log them and move on:

```js
bot.on("error", (err, shardID) => {
  console.error(`Shard ${shardID}:`, err);
});
```

`warn` reports things that work but look wrong, and `debug` traces everything: turn it on when you investigate.

## Rate limits

Discord limits how many requests a bot can make per route. Eris tracks these limits from the response headers and queues your requests, so you never need to wait yourself: a burst of 50 `createMessage` calls is sent as fast as Discord allows. If Discord still answers `429 Too Many Requests`, Eris waits and retries.

A `502 Bad Gateway` is retried up to 3 times before the promise rejects.

The `rest` options tune the request handler:

```js
const bot = new Eris("Bot TOKEN", {
  rest: {
    requestTimeout: 30000, // ms before a request fails with a timeout
    latencyThreshold: 30000, // average latency that triggers a warning
  },
});
```

The gateway has its own limits, such as 120 commands per minute per shard. Eris spaces out what it sends to stay under them. When Discord still rate limits a gateway request, such as a request for guild members, the client emits `rateLimited`.
