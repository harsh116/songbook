import express from "express";
import multer from "multer";

import { __dirname, customAlbumArtDirectoryPath } from "./constants.js";
import { getLyrics } from "./controllers/getLyrics.js";
import { result } from "./controllers/result.js";
import { title } from "process";
import { history } from "./controllers/history.js";
import { editForm, view } from "./controllers/view.js";
import type { ReqQuery } from "./types/index.js";
import { bookmarks } from "./controllers/bookmarks.js";
import { getAllKeywords } from "./database/helpers.js";
import { editSongData } from "./controllers/edit.js";
import { addNewSong } from "./controllers/add.js";
import { deleteSongData } from "./controllers/delete.js";
import { playlists, playlistSongs } from "./controllers/playlists.js";

const PORT = process.env.PORT || 8089;
// const express = require('express')

const app = express();
const upload = multer({ dest: customAlbumArtDirectoryPath });

app.use(express.static(__dirname + "/public"));
// app.use(express.json());

app.set("view engine", "ejs");

app.get("/about", (req, res) => {
  res.render("pages/about", { str: "string" });
});

app.get("/", (req, res) => {
  const queryObj: ReqQuery = req.query as ReqQuery;

  const { theme } = queryObj;

  const keywords_historyData = getAllKeywords() ?? [];
  const keywords_history = keywords_historyData.map(
    (keywordData) => keywordData.keywords
  );
  res.render("pages/index", {
    isLightTheme: theme === "light",
    keywords_history,
  });
});
app.get("/result", result);

app.get("/history", history);

app.get("/bookmarks", bookmarks);

app.get("/view/:songID", view);

app.get("/edit/:songID", (req, res) => {
  editForm(req, res, "edit");
});

app.get("/add", (req, res) => {
  editForm(req, res, "add");
});

app.post("/edit/:songID", upload.any(), editSongData);
app.post("/add", upload.any(), addNewSong);

app.get("/delete/:songID", deleteSongData);

app.get("/playlists", playlists);
app.get("/playlist/:playlistName", playlistSongs);

// app.get("/getlyrics", getLyrics);

app.listen(PORT, () => {
  console.log("listening in PORT", PORT);
});
