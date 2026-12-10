import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  preferredGenres: { type: [String], default: [] },
  preferredMood: { type: String, default: "Chill" }
}, { timestamps: true });

const songSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  album: String,
  genre: String,
  mood: String,
  duration: String,
  cover: String,
  previewUrl: String
}, { timestamps: true });

const playlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true },
  description: String,
  mood: String,
  songs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }]
}, { timestamps: true });

const favouriteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  song: { type: mongoose.Schema.Types.ObjectId, ref: "Song", required: true }
}, { timestamps: true });
favouriteSchema.index({ user: 1, song: 1 }, { unique: true });

const historySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  song: { type: mongoose.Schema.Types.ObjectId, ref: "Song", required: true },
  playedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
export const Song = mongoose.model("Song", songSchema);
export const Playlist = mongoose.model("Playlist", playlistSchema);
export const Favourite = mongoose.model("Favourite", favouriteSchema);
export const History = mongoose.model("History", historySchema);
