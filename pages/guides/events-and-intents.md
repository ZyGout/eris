---
title: Events and intents
description: Listen to gateway events and subscribe to the intents they need
group: Guides
order: 2
---

# Events and intents

The client connects to the Discord gateway and emits an event for each thing that happens: a message is sent, a member joins, a voice state changes. You listen to them with `bot.on`:

```js
bot.on("guildMemberAdd", (guild, member) => {
  console.log(`${member.username} joined ${guild.name}`);
});
```

The [events reference](/reference/events) lists every event and its arguments.

## Intents

Discord only sends the events of the intents your bot subscribes to. Pass them in the `intents` option, by name:

```js
const bot = new Eris("Bot TOKEN", {
  intents: ["guilds", "guildMembers", "guildMessages"],
});
```

You can also pass a number built from `Constants.Intents`. Without the option, Eris subscribes to `allNonPrivileged`: every intent except the privileged ones.

| Intent | Main events |
| --- | --- |
| `guilds` | `guildCreate`, `guildUpdate`, `guildDelete`, `guildRoleCreate`, `channelCreate`, `threadCreate` and the other guild, role, channel and thread events |
| `guildMembers` (privileged) | `guildMemberAdd`, `guildMemberUpdate`, `guildMemberRemove`, `threadMembersUpdate` |
| `guildModeration` | `guildBanAdd`, `guildBanRemove`, `guildAuditLogEntryCreate` |
| `guildExpressions` | `guildEmojisUpdate`, `guildStickersUpdate`, the soundboard events |
| `guildIntegrations` | `guildIntegrationsUpdate`, `integrationCreate`, `integrationUpdate`, `integrationDelete` |
| `guildWebhooks` | `webhooksUpdate` |
| `guildInvites` | `inviteCreate`, `inviteDelete` |
| `guildVoiceStates` | `voiceChannelJoin`, `voiceChannelLeave`, `voiceChannelSwitch`, `voiceStateUpdate` |
| `guildPresences` (privileged) | `presenceUpdate` |
| `guildMessages` | `messageCreate`, `messageUpdate`, `messageDelete`, `messageDeleteBulk` in guilds |
| `guildMessageReactions` | `messageReactionAdd`, `messageReactionRemove` and the other reaction events in guilds |
| `guildMessageTyping` | `typingStart` in guilds |
| `directMessages` | `messageCreate`, `messageUpdate`, `messageDelete` in DMs |
| `directMessageReactions` | reaction events in DMs |
| `directMessageTyping` | `typingStart` in DMs |
| `messageContent` (privileged) | Not an event: fills `content`, `embeds`, `attachments` and `components` of the messages the bot did not send and is not mentioned in |
| `guildScheduledEvents` | `guildScheduledEventCreate`, `guildScheduledEventUpdate`, `guildScheduledEventDelete`, `guildScheduledEventUserAdd`, `guildScheduledEventUserRemove` |
| `autoModerationConfiguration` | `autoModerationRuleCreate`, `autoModerationRuleUpdate`, `autoModerationRuleDelete` |
| `autoModerationExecution` | `autoModerationActionExecution` |
| `guildMessagePolls`, `directMessagePolls` | `messagePollVoteAdd`, `messagePollVoteRemove` |

`interactionCreate` needs no intent: Discord always sends interactions.

> [!WARNING]
> Privileged intents must be turned on in the **Bot** page of your application. Once your bot is in 100 servers or more, Discord also has to approve them. If you ask for a privileged intent that is not turned on, Discord closes the connection with the code `4014`.

## Partial and uncached data

Eris keeps a cache of what the gateway sends: guilds, channels, roles, members and users. Some events can be about something that is not cached, such as a reaction on an old message. In that case the argument is an object with only the IDs Discord sent, and the event docs say so. Check before you use a property:

```js
bot.on("messageReactionAdd", (message, emoji, reactor) => {
  // message can be { id, channel, guildID } when the message is not cached
  if (!message.author) {
    return bot.getMessage(message.channel.id, message.id).then((full) => {
      console.log(`${reactor.id} reacted to ${full.author.username}`);
    });
  }
});
```

## Turning events off

On big bots, handling events you never use costs CPU. The `disableEvents` option skips them entirely:

```js
const bot = new Eris("Bot TOKEN", {
  disableEvents: { TYPING_START: true, PRESENCE_UPDATE: true },
});
```

The keys are the gateway event names, in upper case, as listed in [Discord's docs](https://discord.com/developers/docs/events/gateway-events#receive-events).
