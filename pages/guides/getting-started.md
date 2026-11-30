---
title: Getting started
description: Create a Discord application, install Eris and run your first bot
group: Guides
order: 1
---

# Getting started

This guide takes you from nothing to a bot that answers in your server.

<Steps>
<Step label="Create the application">

Open the [Discord Developer Portal](https://discord.com/developers/applications), click **New Application** and give it a name. On the **Bot** page, click **Reset Token** and copy the token.

> [!WARNING]
> **Keep the token secret.** It is the password of your bot. Never commit it or share it: keep it in an environment variable or a `.env` file that git ignores.

</Step>
<Step label="Invite the bot">

On the **OAuth2** page, open the URL generator, tick the `bot` and `applications.commands` scopes, pick the permissions your bot needs, then open the generated URL to add the bot to a server.

</Step>
<Step label="Install Eris">

You need Node.js 10.4 or newer.

```sh
npm install @zygout/eris
```

Voice uses optional packages and [FFmpeg](https://ffmpeg.org). If your bot never joins voice channels, skip them with `npm install @zygout/eris --omit=optional`.

</Step>
<Step label="Write the bot">

Create `bot.js`:

```js
const Eris = require("@zygout/eris");

const bot = new Eris(`Bot ${process.env.DISCORD_TOKEN}`, {
  intents: ["guilds", "guildMessages", "messageContent"],
});

bot.on("ready", () => {
  console.log(`Logged in as ${bot.user.username}`);
});

bot.on("messageCreate", (message) => {
  if (message.content === "!ping") {
    bot.createMessage(message.channel.id, "Pong!");
  }
});

bot.on("error", (err) => {
  console.error(err);
});

bot.connect();
```

The token starts with `Bot `: that is how Discord tells a bot token from a user's OAuth2 token.

</Step>
<Step label="Run it">

```sh
DISCORD_TOKEN=your-token node bot.js
```

Send `!ping` in your server: the bot answers `Pong!`.

</Step>
</Steps>

> [!INFO]
> `messageContent` is a privileged intent: turn on **Message Content Intent** on the **Bot** page of your application, or Discord refuses the connection. Without it, `message.content` is empty except in DMs and in messages that mention the bot. [Slash commands](/guides/slash-commands) need no intent at all.

## Always listen to `error`

The client is an `EventEmitter`. In Node.js, an `error` event with no listener throws and stops the process. Eris emits `error` for problems it recovers from, such as a dropped connection, so always add a listener.

## How Eris is organized

- [`Client`](/client) is the entry point. It connects to the gateway, keeps the cache and has one method per Discord route, such as `createMessage`, `banGuildMember` or `getGuildAuditLog`.
- Structures such as [`Guild`](/guild), [`Message`](/message) and [`Member`](/member) hold the data Discord sends, with camelCase properties. Their methods call the client for you: `message.addReaction("👍")` is `bot.addMessageReaction(message.channel.id, message.id, "👍")`.
- The cache lives in [`Collection`](/collection)s, which are `Map`s keyed by ID: `bot.guilds.get(id)`, `guild.members.get(id)`, `guild.channels.filter((c) => c.type === 0)`.
- [`Constants`](/reference/constants) holds the enums of the API: channel types, intents, permissions, component types and so on.

## Next steps

- [Events and intents](/guides/events-and-intents): pick the intents your bot needs.
- [Sending messages](/guides/sending-messages): embeds, files, replies and mentions.
- [Slash commands](/guides/slash-commands): the commands users see when they type `/`.
