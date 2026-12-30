const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true,
      default: undefined,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    greeting: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '¡Feliz Año Nuevo 2027! Dejame un regalo de fin de año con dedicatoria.',
    },
    accessory: {
      type: String,
      enum: ['gun', 'violin', 'beer', 'none'],
      default: 'violin',
    },
    aura: {
      type: Number,
      default: 0,
      min: 0,
    },
    offeringsTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    shotsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    knownDeviceIds: {
      type: [String],
      default: [],
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      default: undefined,
      select: false,
      index: true,
    },
    resetPasswordExpires: {
      type: Date,
      default: undefined,
      select: false,
    },
    role: {
      type: String,
      enum: ['USER', 'ADMIN'],
      default: 'USER',
    },
    origin: {
      type: String,
      default: 'rainbowgun',
    },
    meta: {
      lastLogin: { type: Date, default: null },
      loginCount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toPublicProfile = function toPublicProfile() {
  return {
    username: this.username,
    displayName: this.displayName || this.username,
    greeting: this.greeting,
    accessory: this.accessory,
    aura: this.aura || 0,
    offeringsTotal: this.offeringsTotal || 0,
    createdAt: this.createdAt,
  };
};

userSchema.methods.toPrivateProfile = function toPrivateProfile() {
  return {
    id: String(this._id),
    username: this.username,
    email: this.email || '',
    displayName: this.displayName || this.username,
    greeting: this.greeting,
    accessory: this.accessory,
    aura: this.aura || 0,
    offeringsTotal: this.offeringsTotal || 0,
    shotsCount: this.shotsCount || 0,
    role: this.role,
    origin: this.origin,
    meta: this.meta || { lastLogin: null, loginCount: 0 },
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
