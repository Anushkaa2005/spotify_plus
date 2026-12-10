import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Song, Playlist, Favourite, History } from "./models.js";
import { seedSongs } from "./seed.js";
dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json());
const auth = async (req,res,next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Please log in to continue." });
    const payload = jwt.verify(token, process.env.JWT_SECRET || "development_secret_change_me");
    req.user = await User.findById(payload.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "Account not found." });
    next();
  } catch { return res.status(401).json({ message: "Invalid or expired session." }); }
};
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);

app.get("/api/health", (req,res) => res.json({ status:"ok", service:"Spotify Plus API" }));
app.post("/api/auth/register", asyncRoute(async (req,res) => {
  const {name,email,password} = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) return res.status(400).json({message:"Name, valid email and password (minimum 6 characters) are required."});
  if (await User.findOne({email:email.toLowerCase()})) return res.status(409).json({message:"An account with this email already exists."});
  const user = await User.create({name,email,password:await bcrypt.hash(password,12)});
  const token = jwt.sign({id:user._id}, process.env.JWT_SECRET || "development_secret_change_me",{expiresIn:"7d"});
  res.status(201).json({token,user:{id:user._id,name:user.name,email:user.email}});
}));
app.post("/api/auth/login", asyncRoute(async (req,res) => {
  const user = await User.findOne({email:req.body.email?.toLowerCase()});
  if (!user || !await bcrypt.compare(req.body.password || "",user.password)) return res.status(401).json({message:"Incorrect email or password."});
  const token = jwt.sign({id:user._id},process.env.JWT_SECRET || "development_secret_change_me",{expiresIn:"7d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email}});
}));
app.get("/api/auth/me",auth,(req,res)=>res.json({user:req.user}));
app.get("/api/songs",asyncRoute(async(req,res)=>{
  const filter={};
  if(req.query.mood) filter.mood=new RegExp(`^${req.query.mood}$`,"i");
  if(req.query.genre) filter.genre=new RegExp(`^${req.query.genre}$`,"i");
  if(req.query.q) filter.$or=[{title:new RegExp(req.query.q,"i")},{artist:new RegExp(req.query.q,"i")},{genre:new RegExp(req.query.q,"i")}];
  res.json(await Song.find(filter).sort({createdAt:1}));
}));
app.get("/api/songs/:id",asyncRoute(async(req,res)=>{const song=await Song.findById(req.params.id);if(!song)return res.status(404).json({message:"Song not found"});res.json(song)}));
app.post("/api/songs",auth,asyncRoute(async(req,res)=>res.status(201).json(await Song.create(req.body))));
app.get("/api/playlists",auth,asyncRoute(async(req,res)=>res.json(await Playlist.find({user:req.user._id}).populate("songs").sort({updatedAt:-1}))));
app.post("/api/playlists",auth,asyncRoute(async(req,res)=>{
  if(!req.body.name?.trim())return res.status(400).json({message:"Playlist name is required."});
  const p=await Playlist.create({user:req.user._id,name:req.body.name,description:req.body.description||"",mood:req.body.mood||"Any",songs:[]});
  res.status(201).json(await p.populate("songs"));
}));
app.put("/api/playlists/:id",auth,asyncRoute(async(req,res)=>{
  const p=await Playlist.findOneAndUpdate({_id:req.params.id,user:req.user._id},{$set:{name:req.body.name,description:req.body.description,mood:req.body.mood},...(req.body.songId?{$addToSet:{songs:req.body.songId}}:{})},{new:true,runValidators:true}).populate("songs");
  if(!p)return res.status(404).json({message:"Playlist not found"});res.json(p);
}));
app.delete("/api/playlists/:id",auth,asyncRoute(async(req,res)=>{const p=await Playlist.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!p)return res.status(404).json({message:"Playlist not found"});res.json({message:"Playlist deleted"})}));
app.delete("/api/playlists/:id/songs/:songId",auth,asyncRoute(async(req,res)=>{
  const p=await Playlist.findOneAndUpdate({_id:req.params.id,user:req.user._id},{$pull:{songs:req.params.songId}},{new:true}).populate("songs");
  if(!p)return res.status(404).json({message:"Playlist not found"});res.json(p);
}));
app.get("/api/favourites",auth,asyncRoute(async(req,res)=>res.json(await Favourite.find({user:req.user._id}).populate("song").sort({createdAt:-1}))));
app.post("/api/favourites",auth,asyncRoute(async(req,res)=>{
  if(!req.body.songId)return res.status(400).json({message:"Song is required"});
  const fav=await Favourite.findOneAndUpdate({user:req.user._id,song:req.body.songId},{user:req.user._id,song:req.body.songId},{upsert:true,new:true,setDefaultsOnInsert:true}).populate("song");
  res.status(201).json(fav);
}));
app.delete("/api/favourites/:id",auth,asyncRoute(async(req,res)=>{const f=await Favourite.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!f)return res.status(404).json({message:"Favourite not found"});res.json({message:"Removed from favourites"})}));
app.post("/api/history",auth,asyncRoute(async(req,res)=>{
  if(!req.body.songId)return res.status(400).json({message:"Song is required"});
  await History.create({user:req.user._id,song:req.body.songId});
  res.status(201).json({message:"Listening activity saved"});
}));
app.get("/api/history",auth,asyncRoute(async(req,res)=>res.json(await History.find({user:req.user._id}).populate("song").sort({playedAt:-1}).limit(100))));
app.get("/api/analytics",auth,asyncRoute(async(req,res)=>{
  const [totalPlays,genres,topSongs]=await Promise.all([
    History.countDocuments({user:req.user._id}),
    History.aggregate([{$match:{user:req.user._id}},{$lookup:{from:"songs",localField:"song",foreignField:"_id",as:"song"}},{$unwind:"$song"},{$group:{_id:"$song.genre",count:{$sum:1}}},{$sort:{count:-1}}]),
    History.aggregate([{$match:{user:req.user._id}},{$group:{_id:"$song",plays:{$sum:1}}},{$sort:{plays:-1}},{$limit:5},{$lookup:{from:"songs",localField:"_id",foreignField:"_id",as:"song"}},{$unwind:"$song"}])
  ]);
  res.json({totalPlays,genres,topSongs});
}));
app.put("/api/users/profile",auth,asyncRoute(async(req,res)=>{
  const user=await User.findByIdAndUpdate(req.user._id,{$set:{name:req.body.name,preferredGenres:req.body.preferredGenres,preferredMood:req.body.preferredMood}},{new:true,runValidators:true}).select("-password");
  res.json(user);
}));
app.use((err,req,res,next)=>{console.error(err);res.status(err.status||500).json({message:err.message||"Something went wrong."})});
const port=process.env.PORT||5000;
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error("MONGO_URI is missing. Create server/.env from server/.env.example and add your MongoDB Atlas connection string.");
  process.exit(1);
}

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 })
  .then(async () => {
    console.log("MongoDB connected successfully.");
    await seedSongs();
    app.listen(port, () => console.log(`Spotify Plus API running at http://localhost:${port}`));
  })
  .catch(err => {
    console.error("\\nMongoDB connection failed.");
    console.error(err.message);
    console.error("Check that server/.env contains the correct Atlas URI, database username/password, and that your current IP is allowed in Atlas Network Access.");
    console.error("If the password contains @, #, /, ?, or %, URL-encode those characters in the URI.");
    process.exit(1);
  });
