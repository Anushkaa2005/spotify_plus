import { Song } from "./models.js";

// These are royalty-free instrumental demo previews, not the commercial recordings
// of similarly named artists. The catalogue uses clearly labelled demo tracks.
const songs = [
  ["Green Light","Spotify Plus Demo Library","Demo Sessions Vol. 1","Electronic","Energetic","3:02","https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"],
  ["Golden Hour","Spotify Plus Demo Library","Demo Sessions Vol. 1","Ambient","Chill","3:18","https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"],
  ["Sunny Side","Spotify Plus Demo Library","Demo Sessions Vol. 1","Pop","Happy","3:11","https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"],
  ["Still Water","Spotify Plus Demo Library","Demo Sessions Vol. 1","Ambient","Focus","3:26","https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"],
  ["Blue Horizon","Spotify Plus Demo Library","Demo Sessions Vol. 1","Indie","Sad","3:09","https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"],
  ["Move With Me","Spotify Plus Demo Library","Demo Sessions Vol. 1","Dance","Energetic","3:23","https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"],
  ["Bloom Again","Spotify Plus Demo Library","Demo Sessions Vol. 1","Indie","Relaxed","3:30","https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"],
  ["Electric Dreams","Spotify Plus Demo Library","Demo Sessions Vol. 1","Electronic","Happy","3:49","https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"],
  ["After Hours","Spotify Plus Demo Library","Demo Sessions Vol. 1","Electronic","Chill","3:12","https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3"],
  ["Easy Days","Spotify Plus Demo Library","Demo Sessions Vol. 1","R&B","Relaxed","3:39","https://images.unsplash.com/photo-1500534623283-312aade485b7?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3"],
  ["Quiet Mind","Spotify Plus Demo Library","Demo Sessions Vol. 1","Ambient","Focus","3:14","https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"],
  ["First Light","Spotify Plus Demo Library","Demo Sessions Vol. 1","Pop","Happy","3:07","https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=600","https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"]
];

export async function seedSongs() {
  let added = 0;
  for (const [title, artist, album, genre, mood, duration, cover, previewUrl] of songs) {
    const result = await Song.updateOne(
      { title, artist },
      { $setOnInsert: { title, artist, album, genre, mood, duration, cover, previewUrl } },
      { upsert: true }
    );
    if (result.upsertedCount) added += 1;
  }
  console.log(`Demo music catalogue ready (${songs.length} tracks; ${added} newly added).`);
}
