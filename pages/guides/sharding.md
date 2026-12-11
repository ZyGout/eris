---
title: Sharding
description: Split a large bot across shards and processes
group: Guides
order: 7
---

# Sharding

A gateway connection, a shard, can hold up to 2,500 servers. Past that, Discord requires your bot to open several shards, each one receiving the events of part of the servers. Eris does it for you: one `Client` runs as many shards as you ask for.

## Let Discord choose

```js
const bot = new Eris("Bot TOKEN", {
  maxShards: "auto",
});
```

With `"auto"`, Eris asks Discord for the recommended shard count when it connects. It also starts the shards as fast as Discord allows (`shardConcurrency: "auto"`, the default), and waits for every shard before it emits `ready`.

## Watch the shards

Each shard is a [`Shard`](/shard) in `bot.shards`, keyed by its ID:

```js
bot.on("shardReady", (id) => console.log(`Shard ${id} is ready`));
bot.on("shardDisconnect", (err, id) => console.warn(`Shard ${id} disconnected`, err));
bot.on("shardResume", (id) => console.log(`Shard ${id} resumed`));

const latencies = bot.shards.map((shard) => `${shard.id}: ${shard.latency} ms`);
```

A guild knows its shard: `guild.shard.id`.

## Split across processes

When one process is not enough, run several, each with its own range of shards. Every process must use the same `maxShards`:

```js
// Process 1 of 2
const bot = new Eris("Bot TOKEN", {
  maxShards: 16,
  firstShardID: 0,
  lastShardID: 7,
});

// Process 2 of 2: firstShardID 8, lastShardID 15
```

Each process only caches the servers of its shards. To get data from the others, send it between your processes, for example with IPC or Redis.

> [!TIP]
> Shards in the same rate limit bucket start one after the other, 5 seconds apart. With `shardConcurrency: "auto"`, Eris reads how many can start at once from Discord, so large bots start much faster.

## Reconnecting

When a shard loses its connection, Eris resumes the session, so no event is lost. If that fails, it opens a new session. Set `autoreconnect: false` to handle reconnection yourself.

If Discord cannot be reached when you call `bot.connect()`, Eris keeps asking for the gateway until it can. `bot.disconnect()` stops all of it: a `connect()` still waiting rejects with "Connection cancelled by disconnect()" and spawns no shard, and a shard waiting to reconnect stays disconnected. With `bot.disconnect({ reconnect: "auto" })`, they keep going instead.

## Large servers

Discord does not send the full member list of large servers. To get every member, set `getAllUsers: true` with the `guildMembers` intent. Startup then takes longer, since each shard downloads the member lists. To fetch the members of one server when you need them, use `guild.fetchMembers()` instead.
