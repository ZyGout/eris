---
title: Sending messages
description: Send text, embeds, files, replies and polls, and control mentions
group: Guides
order: 3
---

# Sending messages

[`Client#createMessage`](/client#createmessage) sends a message to a channel. Pass a string for plain text, or an object for anything else:

```js
await bot.createMessage(channelID, "Hello!");

await bot.createMessage(channelID, {
  content: "Hello again!",
  tts: false,
});
```

It resolves with the sent [`Message`](/message). Text channels, threads and DMs also have a shortcut: `channel.createMessage(...)`.

## Embeds

```js
await bot.createMessage(channelID, {
  embeds: [{
    title: "Server stats",
    description: "Updated every hour",
    color: 0xE9B13A,
    fields: [
      { name: "Members", value: "1,204", inline: true },
      { name: "Online", value: "312", inline: true },
    ],
    footer: { text: "Eris" },
    timestamp: new Date().toISOString(),
  }],
});
```

A message holds up to 10 embeds. The fields follow [Discord's embed object](https://discord.com/developers/docs/resources/message#embed-object), in snake_case (`icon_url`, `proxy_url`).

## Files

The third argument takes a file, or an array of files, as a `Buffer` and a name:

```js
const fs = require("fs");

await bot.createMessage(channelID, "Here is the report", {
  file: fs.readFileSync("./report.pdf"),
  name: "report.pdf",
});
```

To show an attached image inside an embed, point the embed at it with `attachment://`:

```js
await bot.createMessage(channelID, {
  embeds: [{ image: { url: "attachment://chart.png" } }],
}, { file: chartBuffer, name: "chart.png" });
```

## Replies

```js
await bot.createMessage(message.channel.id, {
  content: "Got it!",
  messageReference: { messageID: message.id },
});
```

The replied user is pinged by default. Turn it off with `allowedMentions: { repliedUser: false }`.

## Mentions

`allowedMentions` controls who a message really pings, whatever its text says. Set a default for the whole client, then override it per message:

```js
const bot = new Eris("Bot TOKEN", {
  allowedMentions: { everyone: false, roles: false, users: true },
});

await bot.createMessage(channelID, {
  content: "<@&123456789012345678> the raid starts!",
  allowedMentions: { roles: ["123456789012345678"] },
});
```

## Editing, deleting and reacting

```js
const sent = await bot.createMessage(channelID, "Working…");
await sent.edit("Done ✅");
await sent.addReaction("👍");
await sent.delete();
```

## Message flags

Flags from [`Constants.MessageFlags`](/reference/constants#messageflags) change how a message behaves. For example, `SUPPRESS_NOTIFICATIONS` sends it without a push notification:

```js
const { Constants } = require("@zygout/eris");

await bot.createMessage(channelID, {
  content: "Nightly backup finished",
  flags: Constants.MessageFlags.SUPPRESS_NOTIFICATIONS,
});
```

## Polls

```js
await bot.createMessage(channelID, {
  poll: {
    question: { text: "Next game night?" },
    answers: [
      { poll_media: { text: "Friday" } },
      { poll_media: { text: "Saturday" } },
    ],
    duration: 24, // hours
    allow_multiselect: false,
  },
});
```

## Direct messages

Open the DM channel first, then send to it:

```js
const dm = await bot.getDMChannel(userID);
await dm.createMessage("Thanks for joining!");
```

The user must share a server with the bot and accept DMs from its members, or the request fails with the error code `50007`.
