---
title: Lobbies and the Social SDK
description: Manage game lobbies and provisional accounts from your game server
group: Guides
order: 10
---

# Lobbies and the Social SDK

The [Discord Social SDK](https://discord.com/developers/docs/discord-social-sdk/overview) brings Discord features into games: friends, voice, and lobbies where players chat. Your game server uses Eris to manage what the players' clients cannot do themselves.

## Lobbies

A [`Lobby`](/lobby) is a group of users who can chat together, with optional metadata. Your server creates it with the bot token and manages its members:

```js
const { Constants } = require("@zygout/eris");

const lobby = await bot.createLobby({
  name: "Ranked match #4821",
  metadata: { map: "harbor", mode: "ranked" },
  idleTimeoutSeconds: 300,
  members: [
    { id: player1ID, metadata: { team: "red" } },
    { id: player2ID, metadata: { team: "blue" }, flags: Constants.LobbyMemberFlags.CAN_LINK_LOBBY },
  ],
});

await lobby.addMember(player3ID, { additionalName: "Captain Rex" });
await lobby.removeMember(player1ID);
```

`bulkEditLobbyMembers` adds, updates or removes up to 25 members in one request. A lobby holds up to 1,000 members.

### Linked channels

A lobby can be linked to a text channel of a Discord server, so the lobby chat and the channel stay in sync. A member with the `CAN_LINK_LOBBY` flag links it from the game. Your server can then give members a single-use invite to that channel:

```js
const { code } = await lobby.createChannelInvite(player2ID);
```

### On behalf of a player

Some routes act as a player, with the player's OAuth2 token and the `sdk.social_layer` scope. Create a second client with that token:

```js
const player = new Eris(`Bearer ${accessToken}`);

const joined = await player.createOrJoinLobby({ secret: "party-7f3a", name: "Party" });
await player.createLobbyMessage(joined.id, "gg!");
const messages = await player.getLobbyMessages(joined.id);
await player.leaveLobby(joined.id);
```

## Provisional accounts

Players without a Discord account can still use the Social SDK through a provisional account tied to your own account system:

```js
const token = await bot.createProvisionalAccountToken({
  externalUserID: "user-1234", // The ID in your account system
  preferredGlobalName: "Rex",
});
// Give token.accessToken to the game client
```

`exchangeProvisionalAccountToken` does the same from an identity provider token (OpenID Connect, Steam, Epic Online Services). When a player later links a real Discord account, the provisional account is merged into it. `unmergeProvisionalAccount` undoes that.

All the lobby and Social SDK methods are in the [`Client`](/client) and [`Lobby`](/lobby) references.
