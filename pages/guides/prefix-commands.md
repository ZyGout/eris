---
title: Prefix commands
description: Build text commands like !help with the built-in CommandClient
group: Guides
order: 6
---

# Prefix commands

[`CommandClient`](/commandclient) is a `Client` with a small command framework for text commands such as `!ping`. It parses the prefix and the arguments, checks permissions and cooldowns, and generates a `help` command.

> [!INFO]
> Prefix commands read message content, so they need the privileged `messageContent` intent. For new bots, [slash commands](/guides/slash-commands) are usually the better choice: they need no intent and Discord shows them to users.

## Create the client

```js
const Eris = require("@zygout/eris");

const bot = new Eris.CommandClient("Bot TOKEN", {
  intents: ["guilds", "guildMessages", "directMessages", "messageContent"],
}, {
  prefix: ["!", "@mention "], // "@mention " is replaced with the bot's mention
  description: "A bot made with Eris",
  owner: "Your name",
});

bot.connect();
```

## Register commands

A command answers with a string, an array of strings (one is picked at random), or a function:

```js
bot.registerCommand("ping", "Pong!", {
  description: "Check that the bot answers",
});

bot.registerCommand("roll", (message, args) => {
  const sides = Number(args[0]) || 6;
  return `🎲 ${1 + Math.floor(Math.random() * sides)}`;
}, {
  description: "Roll a die",
  usage: "[sides]",
  aliases: ["dice"],
  cooldown: 3000,
  cooldownMessage: "Slow down!",
});
```

The function gets the message and the arguments split on spaces. It can return a string, a `createMessage` content object, or a promise of either.

## Subcommands

```js
const config = bot.registerCommand("config", "Use `!config show` or `!config set`");

config.registerSubcommand("show", (message) => `Prefix: ${getPrefix(message.guildID)}`);
config.registerSubcommand("set", (message, args) => setPrefix(message.guildID, args[0]), {
  argsRequired: true,
  usage: "<prefix>",
});
```

## Requirements

`requirements` limits who can run a command. Members who don't match get `permissionMessage`, or nothing:

```js
bot.registerCommand("purge", purgeMessages, {
  guildOnly: true,
  requirements: { permissions: { manageMessages: true } },
  permissionMessage: "You need the Manage Messages permission.",
});
```

`roleIDs`, `roleNames`, `userIDs` and a `custom` function are also available.

## Per-server prefixes

```js
bot.registerGuildPrefix(guildID, "?");
```

## Reaction buttons

A command can add reactions that edit its answer when clicked. See [`examples/reactionButtons.js`](https://github.com/ZyGout/eris/blob/dev/examples/reactionButtons.js). They need the `guildMessageReactions` and `directMessageReactions` intents.

All the command options are listed in [`Command`](/command).
