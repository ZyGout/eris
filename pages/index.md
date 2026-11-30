---
title: Eris
description: A Node.js library for Discord bots, kept up to date with the whole Discord API
---

# Build Discord bots with Eris

A Node.js library that covers every route, option and event of the Discord API, with TypeScript typings. A maintained fork of Eris: code written for Eris 0.18 keeps working.

[Get started →](/guides/getting-started) [API reference](/client) [GitHub](https://github.com/ZyGout/eris)

## Install

<Tabs group="package-manager">
<Tab label="npm">

```sh
npm install @zygout/eris
```

</Tab>
<Tab label="yarn">

```sh
yarn add @zygout/eris
```

</Tab>
<Tab label="pnpm">

```sh
pnpm add @zygout/eris
```

</Tab>
<Tab label="bun">

```sh
bun add @zygout/eris
```

</Tab>
</Tabs>

Already using Eris? Install the fork under the `eris` name and keep your `require("eris")`: see [Migrating from Eris](/guides/migrating-from-eris).

## A bot in 20 lines

```js
const Eris = require("@zygout/eris");

const bot = new Eris("Bot TOKEN", {
  intents: [], // Slash commands need no intent
});

bot.on("ready", async () => {
  // Creating a command that already exists updates it
  await bot.createCommand({ name: "ping", description: "Check that the bot answers" });
  console.log(`Logged in as ${bot.user.username}`);
});

bot.on("interactionCreate", (interaction) => {
  if (interaction instanceof Eris.CommandInteraction && interaction.data.name === "ping") {
    return interaction.createMessage(`Pong! ${bot.shards.get(0).latency} ms`);
  }
});

bot.on("error", (err) => console.error(err));

bot.connect();
```

## What you get

- **🧭 The whole API.** Every route, option, field and event of the Discord API, checked against Discord's docs and OpenAPI spec.
- **🔷 TypeScript typings.** `index.d.ts` types every method, option and structure, so your editor completes them.
- **🧩 Components V2.** Slash commands, buttons, select menus, modals with labels and checkboxes, and component-only messages.
- **🔊 Voice with E2EE.** Play and receive audio with the DAVE end-to-end encryption that Discord now requires.
- **🧱 Sharding built in.** One client runs many shards, starts them as fast as Discord allows, and can split them across processes.
- **🎮 Social SDK.** Lobbies, lobby messages, provisional accounts and OAuth2 user routes for games.

## Where to go next

- [**Getting started** Create the application, invite the bot and run your first lines of code.](/guides/getting-started)
- [**Slash commands** Register commands, read their options and answer them.](/guides/slash-commands)
- [**Components and modals** Buttons, select menus, modals and Components V2 messages.](/guides/components-and-modals)
- [**Events** Every event the client emits, with its arguments.](/reference/events)
- [**Constants** Channel types, intents, permissions and every other enum.](/reference/constants)
- [**Client** All the methods of the client, one per Discord route.](/client)
