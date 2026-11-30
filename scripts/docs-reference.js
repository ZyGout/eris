"use strict";

// Writes the generated reference pages of the docs site into pages/reference:
// - constants.md lists every enum of lib/Constants.js with its values
// - events.md lists every Client event documented with @event in lib
// `npm run docs` runs it before JSDoc. The output is not committed.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "pages", "reference");
const Constants = require(path.join(root, "lib", "Constants.js"));

const read = (file) => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");

// Escapes code for a Markdown table cell: MDX keeps the inside of a code span as is, apart from the pipes
function codeCell(text) {
  return String(text).replace(/\|/g, "\\|");
}

// Escapes text for a Markdown table cell inside an MDX page
function cell(text) {
  return String(text)
    .replace(/\|/g, "\\|")
    .replace(/[{}<>]/g, (c) => `&#${c.charCodeAt(0)};`)
    .replace(/\n+/g, " ")
    .trim();
}

function formatValue(value) {
  if (typeof value === "bigint") {
    return `${value}n`;
  }
  if (typeof value === "string") {
    return `"${value}"`;
  }
  return String(value);
}

// Reads the source of each enum: the expression of every key, its doc comment and its trailing comment
function parseConstantsSource() {
  const src = read("lib/Constants.js");
  const enums = {};
  const blockRe = /^(?:module\.exports\.(\w+)|const (\w+)) = \{\n([\s\S]*?)^\};/gm;
  let block;
  while ((block = blockRe.exec(src))) {
    const name = block[1] || block[2];
    const keys = {};
    let pending = [];
    for (const line of block[3].split("\n")) {
      const doc = line.match(/^\s*\/\*\*\s*(.*?)\s*\*\/\s*$/);
      if (doc) {
        pending.push(doc[1]);
        continue;
      }
      const entry = line.match(/^\s*"?([\w$]+)"?:\s*(.+?),?\s*(?:\/\/\s*(.*))?$/);
      if (entry) {
        const deprecated = pending.some((d) => d.startsWith("@deprecated"));
        const notes = pending.filter((d) => !d.startsWith("@deprecated"));
        if (entry[3]) {
          notes.push(entry[3]);
        }
        const expression = entry[2].replace(/,$/, "").trim();
        keys[entry[1]] = { deprecated, expression, notes };
      }
      pending = [];
    }
    enums[name] = keys;
  }
  return enums;
}

function constantsPage() {
  const source = parseConstantsSource();
  const lines = [
    "---",
    "title: Constants",
    "description: Every enum and flag Eris exports as Eris.Constants, with its values",
    "group: Reference",
    "order: 1",
    "---",
    "",
    "# Constants",
    "",
    "`Eris.Constants` holds the enums and flags of the Discord API. Use them instead of raw numbers, so your code says what it means:",
    "",
    "```js",
    "const { Constants } = require(\"@zygout/eris\");",
    "",
    "if (channel.type === Constants.ChannelTypes.GUILD_FORUM) {",
    "  // ...",
    "}",
    "```",
    "",
    "Names marked *deprecated* still work, but have a newer name with the same value.",
    "",
  ];

  const names = Object.keys(Constants).filter((n) => typeof Constants[n] !== "function");
  const scalars = names.filter((n) => typeof Constants[n] !== "object");
  lines.push("## Versions", "", "| Name | Value |", "| --- | --- |");
  for (const name of scalars) {
    lines.push(`| \`${name}\` | \`${formatValue(Constants[name])}\` |`);
  }
  lines.push("");

  for (const name of names.filter((n) => typeof Constants[n] === "object").sort((a, b) => a.localeCompare(b))) {
    const value = Constants[name];
    lines.push(`## ${name}`, "");
    if (Array.isArray(value)) {
      lines.push(value.map((v) => `\`${formatValue(v)}\``).join(", "), "");
      continue;
    }
    const src = source[name] || {};
    const hasNotes = Object.values(src).some((k) => k.notes.length || k.deprecated);
    lines.push(hasNotes ? "| Name | Value | Notes |" : "| Name | Value |", hasNotes ? "| --- | --- | --- |" : "| --- | --- |");
    for (const key of Object.keys(value)) {
      const meta = src[key];
      let shown = formatValue(value[key]);
      // Keep the readable "1 << 3" form of flags, with the resulting number
      if (meta && /<</.test(meta.expression) && !/[A-Za-z]/.test(meta.expression.replace(/\d+n/g, ""))) {
        shown = `${meta.expression} = ${formatValue(value[key])}`;
      } else if (!meta && typeof value[key] === "bigint") {
        shown = `${formatValue(value[key])} (combination)`;
      }
      const row = [`\`${key}\``, `\`${codeCell(shown)}\``];
      if (hasNotes) {
        const notes = [];
        if (meta && meta.deprecated) {
          notes.push("*deprecated*");
        }
        if (meta) {
          notes.push(...meta.notes.map(cell));
        }
        row.push(notes.join(" "));
      }
      lines.push(`| ${row.join(" | ")} |`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

// Groups events by the resource they are about, in the order of this list
const EVENT_GROUPS = [
  ["Connection", /^(connect|disconnect|ready|shard\w*|hello|debug|warn|error|rawWS|rawREST|unknown|rateLimited)$/],
  ["Interactions", /^(interaction\w*|applicationCommandPermissionsUpdate)$/],
  ["Messages", /^(message\w*|typingStart|channelPinUpdate)$/],
  ["Threads", /^thread\w*$/],
  ["Channels", /^(channel\w*|webhooksUpdate|stageInstance\w*|voiceChannel\w*)$/],
  ["Guilds", /^(guild(?!Member|ScheduledEvent|Soundboard|Audit)\w*|unavailableGuildCreate|inviteCreate|inviteDelete|integration\w*)$/],
  ["Members and users", /^(guildMember\w*|presenceUpdate|userUpdate|guildBan\w*)$/],
  ["Voice", /^(voice\w*|call\w*|soundboardSounds|guildSoundboard\w*)$/],
  ["Scheduled events", /^guildScheduledEvent\w*$/],
  ["Auto moderation", /^autoModeration\w*$/],
  ["Audit log", /^guildAuditLog\w*$/],
  ["Monetization", /^(entitlement\w*|subscription\w*)$/],
];

function parseEvents() {
  const files = [];
  (function walk(dir) {
    for (const f of fs.readdirSync(path.join(root, dir))) {
      const rel = path.join(dir, f);
      if (fs.statSync(path.join(root, rel)).isDirectory()) {
        walk(rel);
      } else if (rel.endsWith(".js")) {
        files.push(rel);
      }
    }
  })("lib");

  const events = new Map();
  for (const file of files) {
    const src = read(file);
    const commentRe = /\/\*\*([\s\S]*?)\*\//g;
    let comment;
    while ((comment = commentRe.exec(src))) {
      const body = comment[1].split("\n").map((l) => l.replace(/^\s*\*\s?/, "")).join("\n");
      const tag = body.match(/@event (\w+)#(\w+)/);
      if (!tag || tag[1] !== "Client" || events.has(tag[2])) {
        continue;
      }
      const description = body.split(/\n@/)[0].trim().replace(/\s*\n\s*/g, " ");
      // The listener arguments are the top-level @prop names. An object documented only by its fields (`request.method`) counts once
      const args = [];
      for (const prop of body.matchAll(/@prop \{([^}]+)\} (\S+)/g)) {
        const name = prop[2].replace(/^\[/, "").split(/[.[\]=]/)[0];
        if (!args.some((a) => a.name === name)) {
          const type = prop[1];
          args.push({ name, type });
        }
      }
      events.set(tag[2], { args, description });
    }
  }
  return events;
}

function eventsPage() {
  const events = parseEvents();
  const grouped = new Map(EVENT_GROUPS.map(([label]) => [label, []]));
  grouped.set("Other", []);
  for (const name of [...events.keys()].sort((a, b) => a.localeCompare(b))) {
    const group = EVENT_GROUPS.find(([, re]) => re.test(name));
    grouped.get(group ? group[0] : "Other").push(name);
  }

  const lines = [
    "---",
    "title: Events",
    "description: Every event the Eris client emits, with its arguments",
    "group: Reference",
    "order: 2",
    "---",
    "",
    "# Events",
    "",
    `The client emits ${events.size} events. Listen to one with \`bot.on(name, listener)\`: the listener gets the arguments listed here, in this order.`,
    "",
    "```js",
    "bot.on(\"messageCreate\", (message) => {",
    "  console.log(`${message.author.username}: ${message.content}`);",
    "});",
    "```",
    "",
    "> [!INFO]",
    "> Most events need a [gateway intent](/guides/events-and-intents). Without the intent, Discord never sends the event, and the listener is never called.",
    "",
  ];

  for (const [label, names] of grouped) {
    if (!names.length) {
      continue;
    }
    lines.push(`## ${label}`, "", "| Event | Arguments | Description |", "| --- | --- | --- |");
    for (const name of names) {
      const { args, description } = events.get(name);
      const argList = args.map((a) => `\`${codeCell(a.name)}\``).join(", ") || "none";
      lines.push(`| [\`${name}\`](/client#${name.toLowerCase()}) | ${argList} | ${cell(description)} |`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "constants.md"), constantsPage());
fs.writeFileSync(path.join(outDir, "events.md"), eventsPage());
console.log(`Wrote ${path.relative(root, outDir)}/constants.md and events.md`);
