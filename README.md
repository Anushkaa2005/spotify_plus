# Spotify Plus

A React + Express + MongoDB music-discovery demo application.

## Requirements
- Node.js 18 or newer
- MongoDB Atlas account (or a local MongoDB server)

## Setup on Windows / VS Code

1. Extract the ZIP.
2. Open the extracted `Spotify_Plus_Complete_Project` folder in VS Code.
3. In the VS Code terminal, run:

   ```powershell
   npm install
   npm run install:all
   ```

4. Copy `server/.env.example` to `server/.env`.
5. Edit `server/.env` and set:
   - `MONGO_URI`: your Atlas connection URI, with `/spotify_plus` as the database name.
   - `JWT_SECRET`: a long random secret.
   - Keep `PORT=5000` and `CLIENT_URL=http://localhost:5173`.

   Example URI format (do not copy the placeholder password):
   `mongodb+srv://spotify_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/spotify_plus?retryWrites=true&w=majority`

   Important: URL-encode special characters in the password. For example, `@` becomes `%40`, `#` becomes `%23`, and `/` becomes `%2F`. Never share `.env` or commit it to GitHub.

6. Start both servers:

   ```powershell
   npm run dev
   ```

7. Open http://localhost:5173

The backend should print `MongoDB connected successfully`, then `Demo music catalogue ready`, and then `Spotify Plus API running...`.

## PowerShell npm script policy issue

If PowerShell says that running scripts is disabled, run this in the same terminal and retry npm:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Alternatively, switch the VS Code terminal profile to **Command Prompt** and run the npm commands there.

## Music catalogue

On first successful database connection, the backend seeds 12 sample demo tracks. These use royalty-free instrumental preview files from SoundHelix and are labelled as Spotify Plus Demo Library recordings; they are not the commercial recordings by famous artists. Tracks are stored in MongoDB and appear in Discover, mood mixes and playlists.

## Troubleshooting registration

- Check the backend terminal for the actual MongoDB or API error.
- Confirm Atlas Network Access includes your current public IP.
- Confirm the database user exists and its password is correct.
- URL-encode special characters in the password in the connection URI.
- Visit http://localhost:5000/api/health to check that the API is running.
- Visit http://localhost:5173/api/health to check that the Vite proxy reaches the API.
