"use strict";

/**
 * The error a request rejects with when Discord answers with an HTTP error and no JSON error code, such as a `502 Bad Gateway`
 * @category Core
 * @extends Error
 * @prop {Number} code The HTTP status code of the response
 * @prop {Object} headers The headers of the response
 * @prop {String} message The status code, status message, method and path of the request, followed by any errors in the body
 * @prop {String} name `DiscordHTTPError [code]`
 * @prop {Object} req The request that failed
 * @prop {Object} res The response from Discord
 * @prop {Object} response The parsed body of the response, if any
 */
class DiscordHTTPError extends Error {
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
      value: res.statusCode,
    });
    let message = `${res.statusCode} ${res.statusMessage} on ${req.method} ${req.path}`;
    const errors = this.flattenErrors(response);
    if (errors.length > 0) {
      message += "\n  " + errors.join("\n  ");
    }
    Object.defineProperty(this, "message", {
      enumerable: false,
      value: message,
    });

    if (stack) {
      this.stack = this.name + ": " + this.message + "\n" + stack;
    } else {
      Error.captureStackTrace(this, DiscordHTTPError);
    }
  }

  get headers() {
    return this.response.headers;
  }

  get name() {
    return this.constructor.name;
  }

  flattenErrors(errors, keyPrefix = "") {
    let messages = [];
    for (const fieldName in errors) {
      if (!errors.hasOwnProperty(fieldName) || fieldName === "message" || fieldName === "code") {
        continue;
      }
      if (Array.isArray(errors[fieldName])) {
        messages = messages.concat(errors[fieldName].map((str) => `${keyPrefix + fieldName}: ${str}`));
      }
    }
    return messages;
  }
}

module.exports = DiscordHTTPError;
