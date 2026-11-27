import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

export const ROLES = Object.freeze({ USER: 'user', ADMIN: 'admin' });

// Stored in E.164 format for Indian mobile numbers, e.g. +919876543210
const PHONE_REGEX = /^\+91[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // creates the unique index; the race-safe duplicate guard
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [EMAIL_REGEX, 'Email is invalid'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [PHONE_REGEX, 'Phone must be a valid Indian mobile number'],
    },
    // bcrypt hash. `select: false` keeps it out of every query unless explicitly requested.
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    profileImage: { type: String, default: null }, // public path, e.g. /uploads/profiles/<uuid>.png
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
      required: true,
    },
    suspended: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

userSchema.index({ createdAt: -1 }); // newest-first lists in the future admin panel
userSchema.index({ role: 1 });

// Hash on every save where the password changed. Plain text never reaches the DB.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, env.BCRYPT_ROUNDS);
});

// Requires the document to have been loaded with .select('+password')
userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Safety net: whatever happens, JSON output never contains the hash.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
