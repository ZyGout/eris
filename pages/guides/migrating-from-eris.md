---
title: Migrating from Eris
description: Move a bot from Eris 0.18 to this fork
group: Guides
order: 12
---

# Migrating from Eris

This fork keeps the API of Eris: classes, methods, events and options keep their names. Most bots move over by changing only the dependency.

## Install the fork under the `eris` name

```sh
npm install eris@npm:@zygout/eris
```

`require("eris")` then loads the fork, so your code and its imports don't change. To use the fork's own name instead, install `@zygout/eris` and require it.

## What changed since Eris 0.18.0

Some of these changes were merged into Eris after 0.18.0 but never released.

- **Removed guild methods.** `createGuild`, `createGuildFromTemplate`, `deleteGuild`, `editGuildMFALevel`, `Guild#delete`, `Guild#editMFALevel` and `GuildTemplate#createGuild` are gone: Discord no longer lets bots use them.
- **Auto moderation.** `createAutoModerationRule`, `editAutoModerationRule`, `getAutoModerationRule` and `getAutoModerationRules` return [`AutoModerationRule`](/automoderationrule) objects with camelCase properties, such as `triggerType`, instead of raw objects. So do the `autoModerationRule*` events, and `autoModerationRuleUpdate` now passes `(guild, rule, oldRule)` instead of `(guild, oldRule, newRule)`.
- **Voice.** `VoiceConnection#sendBuffer` and `sendNonce` are removed (`sendHeader` replaces them), and `VoiceConnection#modes` is an array. Voice no longer uses `tweetnacl`, and needs `@snazzah/davey` for end-to-end encryption: see [Voice](/guides/voice).
- **Retired guild features.** `Constants.GuildFeatures` no longer lists the features Discord retired, such as `COMMERCE` and `PRIVATE_THREADS`.
- **TypeScript.** The rows of `ModalSubmitInteraction#data.components` can also be labels and text displays. Check a row's `type` before you read its `components`.

## Renamed, still working

These names have a new name but keep working, marked as deprecated:

| Old name | New name |
| --- | --- |
| `Constants.ComponentTypes.SELECT_MENU` | `STRING_SELECT` |
| `Constants.ActivityTypes.GAME` | `PLAYING` |
| `SelectMenuOptions` (TypeScript) | `StringSelectOptions` |
| `CreateAutoModerationRuleOptions` (TypeScript) | `AutoModerationCreateOptions` |
| `EditAutoModerationRuleOptions` (TypeScript) | `AutoModerationEditOptions` |

## What you get

- Voice works again, with the encryption modes and the end-to-end encryption Discord now requires.
- [Components V2](/guides/components-and-modals#components-v2) messages, and modals with labels, text displays, file uploads, radio groups and checkboxes.
- Monetization: entitlements, SKUs, subscriptions and premium buttons.
- [Lobbies and the Social SDK](/guides/lobbies-and-social-sdk), user-installable apps, entry point commands, message search, recurring scheduled events, guild join requests, thread search and every field Discord added since 2024.
- Fixes, such as command localizations and `defaultMemberPermissions` that never reached Discord, reaction buttons in DMs, and requests that retried forever.

## Versions

The fork follows [semver](https://semver.org) from 0.19.0. While the version starts with 0, a minor release (0.20 to 0.21) can contain breaking changes, listed in its [release notes](https://github.com/ZyGout/eris/releases). A patch release (0.20.0 to 0.20.1) never does.
