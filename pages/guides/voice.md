---
title: Voice
description: Join voice channels, play audio and receive it, with end-to-end encryption
group: Guides
order: 8
---

# Voice

Eris joins voice channels, plays files, streams and URLs, and receives what users say. Discord requires end-to-end encryption (the DAVE protocol) on every call, and Eris supports it.

## What you need

`npm install @zygout/eris` also installs the optional packages voice uses:

| Package | Why |
| --- | --- |
| `@snazzah/davey` | End-to-end encryption (DAVE). Without it, Discord refuses the connection with the close code `4017`. |
| `opusscript` | Encodes audio to Opus. Install `@discordjs/opus` for a faster native encoder: Eris uses it when it is there. |
| `@stablelib/xchacha20poly1305` | Transport encryption when your Node.js build has no AES-256-GCM. `sodium-native` works too. |

You also need [FFmpeg](https://ffmpeg.org) on your `PATH` to play anything that is not already Opus in an Ogg, WebM or DCA container. The bot needs the `guildVoiceStates` intent.

## Play a file

```js
bot.on("interactionCreate", async (interaction) => {
  if (!(interaction instanceof Eris.CommandInteraction) || interaction.data.name !== "play") {
    return;
  }

  const channelID = interaction.member.voiceState.channelID;
  if (!channelID) {
    return interaction.createMessage("Join a voice channel first.");
  }

  const connection = await bot.joinVoiceChannel(channelID);
  connection.play("./music/song.mp3");
  await interaction.createMessage("Now playing 🎵");

  connection.once("end", () => {
    bot.leaveVoiceChannel(channelID);
  });
});
```

[`joinVoiceChannel`](/client#joinvoicechannel) resolves with a [`VoiceConnection`](/voiceconnection) once the connection is ready. `play` takes a file path, a URL or a readable stream.

## Control playback

```js
connection.pause();
connection.resume();
connection.stopPlaying();

// Change the volume on the fly. Costs some CPU, so turn it on when you start playing
connection.play(stream, { inlineVolume: true });
connection.setVolume(0.5);
```

The connection emits `start` and `end` around each track, and `error` when something fails.

## Receive audio

```js
const receiver = connection.receive("pcm"); // or "opus"
receiver.on("data", (data, userID, timestamp, sequence) => {
  // data is a Buffer of 48 kHz stereo PCM from one user
});
```

`speakingStart` and `speakingStop` tell you who is talking.

## One stream, many channels

To play the same audio in many channels, like a radio, use a [`SharedStream`](/sharedstream): it encodes once and sends to every connection added to it.

## Troubleshooting

- **`4017` when joining:** `@snazzah/davey` is missing. Reinstall without `--omit=optional`.
- **No sound, no error:** FFmpeg is not on the `PATH`, or the file is in a format it cannot read. Listen to the connection's `debug` and `warn` events to see why.
- **Choppy audio:** install `@discordjs/opus`, and avoid `inlineVolume` when you don't need it.
