---
title: OAuth2 clients
description: Call the Discord API on behalf of a user with their OAuth2 access token
group: Guides
order: 11
---

# OAuth2 clients

When users log in to your website with Discord, you get an OAuth2 access token for each of them. A `Client` created with that token calls the API as the user, within the scopes they granted. It never connects to the gateway: only use its REST methods.

```js
const Eris = require("@zygout/eris");

const user = new Eris(`Bearer ${accessToken}`, { restMode: true });

const me = await user.getSelf();
const guilds = await user.getRESTGuilds();
```

`restMode` lets the client fetch objects over REST, since it has no cache to read from.

## What a user token can do

| Method | Scope |
| --- | --- |
| `getSelf` | `identify` (`email` adds the email address) |
| `getRESTGuilds` | `guilds` |
| `getSelfGuildMember(guildID)` | `guilds.members.read` |
| `getSelfConnections` | `connections` |
| `getSelfEntitlements(applicationID)` | `applications.entitlements` |
| `getSelfRoleConnection`, `editSelfRoleConnection`, `deleteSelfRoleConnection` | `role_connections.write` |
| `getOpenIDUserInfo` | `openid` |
| `getOAuth2Authorization` | any |

## Linked roles

With linked roles, a server can give a role to members who meet conditions your app checks, such as "has played 100 matches". Declare the metadata once with the bot token, then set each user's values with their token:

```js
const { Constants } = require("@zygout/eris");

// Once, with the bot, after its "ready" event
await bot.editRoleConnectionMetadataRecords([{
  key: "matches",
  name: "Matches played",
  description: "Matches played at least",
  type: Constants.RoleConnectionMetadataTypes.INTEGER_GREATER_THAN_OR_EQUAL,
}]);

// For each user, with their token
await user.editSelfRoleConnection(applicationID, {
  platformName: "My Game",
  platformUsername: "Rex",
  metadata: { matches: 142 },
});
```

## Getting the token

Eris does not run the OAuth2 flow itself. Redirect users to Discord's authorization URL, then exchange the code your redirect URL receives for a token, as described in [Discord's OAuth2 docs](https://discord.com/developers/docs/topics/oauth2). Store the refresh token, and refresh the access token before it expires.
