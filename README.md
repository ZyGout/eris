Eris [![NPM version](https://img.shields.io/npm/v/@zygout/eris.svg?style=flat-square&color=informational)](https://npmjs.com/package/@zygout/eris)
====

A Node.js library for the Discord API, with voice support. A maintained fork of [Eris](https://github.com/abalabahaha/eris).

Features
--------

- The Discord REST API and gateway, with automatic sharding and rate limit handling.
- Slash commands, context menus, autocomplete, buttons, select menus, modals, and messages made of Components V2.
- Voice: playing audio through FFmpeg, receiving audio, and the end-to-end encryption (DAVE) Discord requires for calls.
- Threads and forums, polls, scheduled events, auto moderation, soundboard, monetization and lobbies.
- Guilds, channels, members, roles and messages cached in `Collection`s.
- `CommandClient`, for prefix commands with reaction buttons.
- TypeScript typings included, and a single required dependency (`ws`).

Installing
----------

You will need Node.js 10.4 or newer.

```
npm install @zygout/eris
```

This also installs the optional packages used for voice. If you don't need voice, leave them out with `--omit=optional`.

Coming from Eris 0.18? Install it under the `eris` name, so `require("eris")` keeps working: `npm install eris@npm:@zygout/eris`. The [0.19.0 release notes](https://github.com/ZyGout/eris/releases/tag/v0.19.0) list the few breaking changes.

### Voice

Voice support relies on:

- `@snazzah/davey`, for end-to-end encryption (the DAVE protocol). Discord requires it for voice calls: without it, Discord refuses the connection with close code `4017`.
- `@stablelib/xchacha20poly1305`, for transport encryption when AES-256-GCM is not available in your Node.js build. `sodium-native` works too.
- `opusscript`, to encode audio to Opus. `@discordjs/opus` is faster and is used instead when it is installed.
- [FFmpeg](https://ffmpeg.org) on your `PATH`, to play files that are not already Opus in an Ogg, WebM or DCA container.

Example
-------

```js
const Eris = require("@zygout/eris");

// Replace TOKEN with your bot account's token
const bot = new Eris("Bot TOKEN", {
  intents: [
    "guilds",
    "guildMessages",
    "directMessages",
    "messageContent", // Privileged: enable "Message Content Intent" on your application's Bot page first
  ],
});

bot.on("ready", () => { // When the bot is ready
  console.log("Ready!"); // Log "Ready!"
});

bot.on("error", (err) => {
  console.error(err); // or your preferred logger
});

bot.on("messageCreate", (msg) => { // When a message is created
  if (msg.content === "!ping") { // If the message content is "!ping"
    bot.createMessage(msg.channel.id, "Pong!"); // Send a message in the same channel with "Pong!"
  } else if (msg.content === "!pong") { // Otherwise, if the message is "!pong"
    bot.createMessage(msg.channel.id, "Ping!"); // Respond with "Ping!"
  }
});

bot.connect(); // Get the bot to connect to Discord
```

Without the `messageContent` intent, `msg.content` is empty, except in DMs and in messages that mention your bot. Slash commands don't need it: see [applicationCommands.js](examples/applicationCommands.js).

More examples are in [the examples folder](examples), including slash commands, components, Components V2 and modals, voice, and sharding.

Documentation
-------------

- [The Eris docs](https://abal.moe/Eris/docs) cover getting started and the API. Newer features are documented in the JSDoc comments of `lib/` and in `index.d.ts`.
- [The examples folder](examples) shows the common use cases.
- [The releases page](https://github.com/ZyGout/eris/releases) lists the changes in each version.

Contributing
------------

Report bugs and ask for features in [the issues](https://github.com/ZyGout/eris/issues). Pull requests target the `dev` branch: see [CONTRIBUTING.md](CONTRIBUTING.md).

License
-------

MIT. Refer to the [LICENSE](LICENSE) file.
