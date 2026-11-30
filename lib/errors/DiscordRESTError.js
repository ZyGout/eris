"use strict";

/**
 * The error a request rejects with when Discord answers with a JSON error, such as `Missing Permissions` or `Unknown Message`
 * @category Core
 * @extends Error
 * @prop {Number} code The [JSON error code](https://discord.com/developers/docs/topics/opcodes-and-status-codes#json-json-error-codes) from Discord, such as `50013` for missing permissions, or `-1` if Discord sent none
 * @prop {Object} headers The headers of the response
 * @prop {String} message The error message from Discord, followed by one line for each invalid field
 * @prop {String} name `DiscordRESTError [code]`
 * @prop {Object} req The request that failed
 * @prop {Object} res The response from Discord
 * @prop {Object} response The parsed JSON body of the response
 */
class DiscordRESTError extends Error {
  constructor(req, res, response, stack) {
    super();

    Object.defineProperty(this, "req", {
      enumerable: false,
      value: req,
    });
    Object.defineProperty(this, "res", {
      enumerable: false,
      value: res,
    });
    Object.defineProperty(this, "response", {
      enumerable: false,
      value: response,
    });

    Object.defineProperty(this, "code", {
      enumerable: false,
      value: +response.code || -1,
    });
    let message = response.message || "Unknown error";
    if (response.errors) {
      message += "\n  " + this.flattenErrors(response.errors).join("\n  ");
    } else {
      const errors = this.flattenErrors(response);
      if (errors.length > 0) {
        message += "\n  " + errors.join("\n  ");
      }
    }
    Object.defineProperty(this, "message", {
      enumerable: false,
      value: message,
    });

    if (stack) {
      this.stack = this.name + ": " + this.message + "\n" + stack;
    } else {
      Error.captureStackTrace(this, DiscordRESTError);
    }
  }

  get headers() {
    return this.response.headers;
  }

  get name() {
    return `${this.constructor.name} [${this.code}]`;
  }

  flattenErrors(errors, keyPrefix = "") {
    let messages = [];
    for (const fieldName in errors) {
      if (!errors.hasOwnProperty(fieldName) || fieldName === "message" || fieldName === "code") {
        continue;
      }
      if (fieldName === "_errors") {
        messages = messages.concat(
          errors._errors.map((obj) => `${keyPrefix ? `${keyPrefix}: ` : ""}${obj.message}`),
        );
        continue;
      }
      if (errors[fieldName]._errors) {
        messages = messages.concat(errors[fieldName]._errors.map((obj) => `${keyPrefix + fieldName}: ${obj.message}`));
      } else if (Array.isArray(errors[fieldName])) {
        messages = messages.concat(errors[fieldName].map((str) => `${keyPrefix + fieldName}: ${str}`));
      } else if (typeof errors[fieldName] === "object") {
        messages = messages.concat(this.flattenErrors(errors[fieldName], keyPrefix + fieldName + "."));
      }
    }
    return messages;
  }
}

module.exports = DiscordRESTError;
