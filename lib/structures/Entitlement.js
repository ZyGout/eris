"use strict";

const Base = require("./Base");

/**
 * Represents an entitlement
 * @category Monetization
 * @prop {String} applicationID The ID of the parent application
 * @prop {Boolean} consumed For consumable items, whether or not the entitlement has been consumed
 * @prop {Boolean} deleted Whether the entitlement was deleted
 * @prop {Number?} endsAt Timestamp of when the entitlement is no longer valid
 * @prop {Number?} fulfilledAt Timestamp of when the entitlement was fulfilled
 * @prop {Number?} fulfillmentStatus The fulfillment status of the entitlement. See `Constants.EntitlementFulfillmentStatuses`
 * @prop {String?} gifterUserID The ID of the user who gifted the entitlement, if any
 * @prop {String?} guildID The ID of the guild that is granted access to the SKU, if any
 * @prop {String} id The ID of the entitlement
 * @prop {String?} parentID The ID of the parent entitlement, if any
 * @prop {String} skuID The ID of the SKU
 * @prop {Number?} startsAt Timestamp of when the entitlement starts being valid
 * @prop {Number} type The type of entitlement. See [the official Discord API documentation entry](https://discord.com/developers/docs/resources/entitlement#entitlement-object-entitlement-types) for a list of types
 * @prop {String?} userID The ID of the user that is granted access to the SKU, if any
 */
class Entitlement extends Base {
  constructor(data, client) {
    super(data.id);
    this._client = client;
    this.applicationID = data.application_id;
    this.guildID = data.guild_id !== undefined ? data.guild_id : null;
    this.skuID = data.sku_id;
    this.type = data.type;
    this.userID = data.user_id !== undefined ? data.user_id : null;
    this.update(data);
  }

  update(data) {
    if (data.consumed !== undefined) {
      this.consumed = data.consumed;
    }
    if (data.deleted !== undefined) {
      this.deleted = data.deleted;
    }
    if (data.ends_at !== undefined) {
      this.endsAt = data.ends_at ? Date.parse(data.ends_at) : null;
    }
    if (data.fulfilled_at !== undefined) {
      this.fulfilledAt = data.fulfilled_at ? Date.parse(data.fulfilled_at) : null;
    }
    if (data.fulfillment_status !== undefined) {
      this.fulfillmentStatus = data.fulfillment_status;
    }
    if (data.gifter_user_id !== undefined) {
      this.gifterUserID = data.gifter_user_id;
    }
    if (data.parent_id !== undefined) {
      this.parentID = data.parent_id;
    }
    if (data.starts_at !== undefined) {
      this.startsAt = data.starts_at ? Date.parse(data.starts_at) : null;
    }
  }

  /**
   * Mark this entitlement as consumed. Only available for one-time purchase consumable SKUs
   * @returns {Promise}
   */
  consume() {
    return this._client.consumeEntitlement.call(this._client, this.id);
  }

  /**
   * Delete this entitlement. Only available for test entitlements
   * @returns {Promise}
   */
  delete() {
    return this._client.deleteTestEntitlement.call(this._client, this.id);
  }

  toJSON(props = []) {
    return super.toJSON([
      "applicationID",
      "consumed",
      "deleted",
      "endsAt",
      "fulfilledAt",
      "fulfillmentStatus",
      "gifterUserID",
      "guildID",
      "parentID",
      "skuID",
      "startsAt",
      "type",
      "userID",
      ...props,
    ]);
  }
}

module.exports = Entitlement;
