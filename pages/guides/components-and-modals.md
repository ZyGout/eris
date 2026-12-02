---
title: Components and modals
description: Buttons, select menus, modals and messages made of Components V2
group: Guides
order: 5
---

# Components and modals

Components are the interactive parts of a message: buttons and select menus. Modals are pop-up forms. Both send an interaction when a user uses them.

## Buttons

Buttons live in an action row, up to 5 per row:

```js
const { Constants } = require("@zygout/eris");

await bot.createMessage(channelID, {
  content: "Accept the rules to get access",
  components: [{
    type: Constants.ComponentTypes.ACTION_ROW,
    components: [
      {
        type: Constants.ComponentTypes.BUTTON,
        style: Constants.ButtonStyles.SUCCESS,
        custom_id: "rules_accept",
        label: "Accept",
      },
      {
        type: Constants.ComponentTypes.BUTTON,
        style: Constants.ButtonStyles.LINK,
        url: "https://example.com/rules",
        label: "Read the rules",
      },
    ],
  }],
});
```

Components are sent as Discord defines them, in snake_case (`custom_id`, `min_values`). Link buttons open a URL and send no interaction.

## Handle a click

Clicks arrive as a [`ComponentInteraction`](/componentinteraction). `data.custom_id` tells which component was used:

```js
bot.on("interactionCreate", async (interaction) => {
  if (interaction instanceof Eris.ComponentInteraction && interaction.data.custom_id === "rules_accept") {
    await bot.addGuildMemberRole(interaction.guildID, interaction.member.id, memberRoleID);
    return interaction.createMessage({
      content: "Welcome in!",
      flags: Constants.MessageFlags.EPHEMERAL,
    });
  }
});
```

To change the message that holds the button instead of answering, use `editParent`. `deferUpdate` acknowledges the click without changing anything yet.

```js
return interaction.editParent({ content: "Accepted ✅", components: [] });
```

## Select menus

```js
await bot.createMessage(channelID, {
  content: "Pick your roles",
  components: [{
    type: Constants.ComponentTypes.ACTION_ROW,
    components: [{
      type: Constants.ComponentTypes.STRING_SELECT,
      custom_id: "roles",
      placeholder: "Choose…",
      min_values: 0,
      max_values: 2,
      options: [
        { label: "News", value: "news", emoji: { name: "📰" } },
        { label: "Events", value: "events", emoji: { name: "🎉" } },
      ],
    }],
  }],
});
```

The chosen values are in `interaction.data.values`. `USER_SELECT`, `ROLE_SELECT`, `MENTIONABLE_SELECT` and `CHANNEL_SELECT` let users pick Discord objects instead, and `default_values` preselects some.

## Modals

A modal opens in answer to a command or a component. Each input sits in a label:

```js
return interaction.createModal({
  custom_id: "feedback",
  title: "Send feedback",
  components: [
    {
      type: Constants.ComponentTypes.LABEL,
      label: "What should we improve?",
      component: {
        type: Constants.ComponentTypes.TEXT_INPUT,
        custom_id: "text",
        style: Constants.TextInputStyles.PARAGRAPH,
        max_length: 1000,
      },
    },
  ],
});
```

The answers come back as a [`ModalSubmitInteraction`](/modalsubmitinteraction):

```js
if (interaction instanceof Eris.ModalSubmitInteraction && interaction.data.custom_id === "feedback") {
  const label = interaction.data.components.find((c) => c.type === Constants.ComponentTypes.LABEL);
  console.log(label.component.value);
  return interaction.createMessage({ content: "Thanks!", flags: Constants.MessageFlags.EPHEMERAL });
}
```

Modals can also hold text displays, select menus, file uploads, radio groups and checkboxes.

## Components V2

A components V2 message is made of components only: no `content`, `embeds`, `poll` or stickers. You get containers, sections, text, images, files and separators to lay out rich messages. Discord needs the `IS_COMPONENTS_V2` flag on it, and Eris adds that flag for you as soon as a top-level component is anything other than an action row, on every method that sends or edits a message:

```js
await bot.createMessage(channelID, {
  components: [{
    type: Constants.ComponentTypes.CONTAINER,
    accent_color: 0xE9B13A,
    components: [
      {
        type: Constants.ComponentTypes.SECTION,
        components: [{ type: Constants.ComponentTypes.TEXT_DISPLAY, content: "## Release 0.20\nFull API coverage" }],
        accessory: { type: Constants.ComponentTypes.THUMBNAIL, media: { url: iconURL } },
      },
      { type: Constants.ComponentTypes.SEPARATOR, divider: true },
      {
        type: Constants.ComponentTypes.ACTION_ROW,
        components: [{ type: Constants.ComponentTypes.BUTTON, style: Constants.ButtonStyles.LINK, label: "Changelog", url: changelogURL }],
      },
    ],
  }],
});
```

Set `flags: Constants.MessageFlags.IS_COMPONENTS_V2` yourself only for a components V2 message made of action rows alone, since Eris can't tell it apart from a classic message. Images and files sent with the message are shown only where a component points to them with `attachment://<file name>`.

### Editing a message into components V2

An edit can add the `IS_COMPONENTS_V2` flag but never remove it. When you turn a classic message into a components V2 message, also clear what it had, or Discord refuses the edit:

```js
await bot.editMessage(channelID, messageID, {
  content: null,
  embeds: [],
  components: [{ type: Constants.ComponentTypes.TEXT_DISPLAY, content: "Poll closed, thanks for voting!" }],
});
```

On the same message, `SUPPRESS_EMBEDS` is the only other flag an edit can change, and it can be both set and unset.

The full example, with a modal, is in [`examples/componentsV2.js`](https://github.com/ZyGout/eris/blob/dev/examples/componentsV2.js). Discord's [component reference](https://discord.com/developers/docs/components/reference) lists every component and its fields.
