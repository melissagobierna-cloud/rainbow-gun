const mongoose = require('mongoose');

const giftSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientUsernameLower: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    senderUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    senderName: {
      type: String,
      trim: true,
      maxlength: 30,
      default: 'Anónimo',
    },
    senderIsGuest: {
      type: Boolean,
      default: true,
    },
    senderDeviceHash: {
      type: String,
      default: '',
      select: false,
    },
    giftName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 30,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 140,
    },
    seed: {
      type: Number,
      required: true,
    },
    varIdx: {
      type: Number,
      required: true,
      min: 0,
      max: 19,
    },
    powerId: {
      type: String,
      default: 'supernova',
    },
    hue: {
      type: Number,
      default: 0.83,
    },
    auraBonus: {
      type: Number,
      required: true,
      default: 500,
    },
  },
  {
    timestamps: true,
  }
);

giftSchema.index({ recipient: 1, createdAt: -1 });

giftSchema.methods.toPublicDTO = function toPublicDTO() {
  return {
    id: String(this._id),
    giftName: this.giftName,
    label: this.giftName,
    msg: this.message,
    message: this.message,
    senderName: this.senderName || 'Anónimo',
    senderIsGuest: Boolean(this.senderIsGuest),
    seed: this.seed,
    varIdx: this.varIdx,
    powerId: this.powerId,
    hue: this.hue,
    aura: this.auraBonus,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Gift', giftSchema);
