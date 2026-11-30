---
title: Slash commands
description: Register application commands, read their options and answer them
group: Guides
order: 4
---

# Slash commands

Slash commands are the commands users see when they type `/`. They need no intent, and they work even when your bot cannot read messages.

## Register the commands

Register them once, when they change, not on every start. [`bulkEditCommands`](/client#bulkeditcommands) replaces all the global commands of your application with the list you pass:

```js
const { Constants } = require("@zygout/eris");

await bot.bulkEditCommands([
  {
    name: "weather",
    description: "Show the weather in a city",
    type: Constants.ApplicationCommandTypes.CHAT_INPUT,
    options: [
      {
        name: "city",
        description: "The city",
        type: Constants.ApplicationCommandOptionTypes.STRING,
        required: true,
        autocomplete: true,
      },
      {
        name: "units",
        description: "Metric or imperial",
        type: Constants.ApplicationCommandOptionTypes.STRING,
        choices: [
          { name: "Metric", value: "metric" },
          { name: "Imperial", value: "imperial" },
        ],
      },
    ],
  },
  {
    name: "Report message",
    type: Constants.ApplicationCommandTypes.MESSAGE, // A right-click menu entry on messages
  },
]);
```

> [!TIP]
> Global commands can take a while to show up in every client. While you develop, register them in a test server with [`bulkEditGuildCommands`](/client#bulkeditguildcommands)`(guildID, commands)`: they update instantly.

The [`Client`](/client) also has `createCommand`, `editCommand` and `deleteCommand` for one command at a time, and their `Guild` versions.

## Answer a command

Commands arrive in the `interactionCreate` event as a [`CommandInteraction`](/commandinteraction):

```js
bot.on("interactionCreate", async (interaction) => {
  if (!(interaction instanceof Eris.CommandInteraction)) {
    return;
  }

  if (interaction.data.name === "weather") {
    const city = interaction.data.options.find((o) => o.name === "city").value;
    const units = interaction.data.options.find((o) => o.name === "units")?.value || "metric";
    return interaction.createMessage(`It is sunny in ${city} (${units})`);
  }
});
```

`interaction.member` is the member who ran the command in a server, and `interaction.user` the user in a DM.

You must answer within 3 seconds. If your work takes longer, defer first, then edit the answer:

```js
await interaction.defer();
const forecast = await fetchForecast(city); // Takes a few seconds
await interaction.editOriginalMessage(`Tomorrow in ${city}: ${forecast}`);
```

## Ephemeral answers

An ephemeral answer is only visible to the user who ran the command:

```js
return interaction.createMessage({
  content: "Only you can see this",
  flags: Constants.MessageFlags.EPHEMERAL,
});
```

To defer an ephemeral answer, pass the flag to `defer`: `interaction.defer(Constants.MessageFlags.EPHEMERAL)`.

## Follow-up messages

After the first answer, send more messages with `createFollowup`:

```js
await interaction.createMessage("Starting the backup…");
await interaction.createFollowup("Backup done ✅");
```

## Autocomplete

When an option has `autocomplete: true`, Discord sends an [`AutocompleteInteraction`](/autocompleteinteraction) as the user types. Answer with up to 25 choices:

```js
const cities = ["Paris", "Lyon", "Marseille", "Lille", "Toulouse"];

bot.on("interactionCreate", (interaction) => {
  if (interaction instanceof Eris.AutocompleteInteraction) {
    const typed = interaction.data.options.find((o) => o.focused).value.toLowerCase();
    return interaction.result(
      cities.filter((c) => c.toLowerCase().startsWith(typed)).map((c) => ({ name: c, value: c })),
    );
  }
});
```

## Subcommands

Options of type `SUB_COMMAND` and `SUB_COMMAND_GROUP` group commands under one name, like `/config show` and `/config set`. The chosen subcommand is the first option, and its own options are nested in it:

```js
const sub = interaction.data.options[0];
if (sub.name === "set") {
  const key = sub.options.find((o) => o.name === "key").value;
  // ...
}
```

## Users, roles and channels in options

For `USER`, `ROLE`, `CHANNEL`, `MENTIONABLE` and `ATTACHMENT` options, the value is an ID. The full objects are in `interaction.data.resolved`:

```js
const userID = interaction.data.options.find((o) => o.name === "target").value;
const member = interaction.data.resolved.members.get(userID);
```

## Who can use a command

`defaultMemberPermissions` hides a command from members who lack a permission, and `contexts` limits where it can be used:

```js
await bot.createCommand({
  name: "purge",
  description: "Delete recent messages",
  defaultMemberPermissions: Constants.Permissions.manageMessages,
  contexts: [Constants.InteractionContextTypes.GUILD],
});
```

Server admins can still change these permissions in their server settings.
