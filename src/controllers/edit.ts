import type { Request, Response } from "express";
import {
  addPlaylistSongs,
  deletePlaylist_songsRecord,
  getSongDataByID,
  getSongTableDataByID,
  updateLyricUrlRecord,
  updateSongdataRecord,
} from "../database/helpers.js";
import type { ReqQuery } from "../types/index.js";
import { viewPage } from "./constants.js";
import { toArray } from "../helpers.js";
import path from "path";
import { syncFolderPath } from "../constants.js";

interface ReqBody {
  title: string;
  artist: string;
  album: string;
  releaseDate: string;
  lyrics: string;
  description: string;
  playlists: string[];
  playlistAdd: string;
  currentPlaylistBuffer: string[];
}

export const editSongData = async (req: Request, res: Response) => {
  const { songID } = req.params as { songID: string };

  const formData = req.body as ReqBody;

  console.log("formData: ", formData);

  const uploadedFiles = req.files as Express.Multer.File[];
  const uploadedFile = uploadedFiles[0];

  //   console.log("uploadedFiles: ", uploadedFiles[0]);

  //   const uploadedFile =

  //   console.log("formData: ", formData);

  //   const reqBody: ReqBody = {
  //     title: formData.get("title") as string,
  //     artist: formData.get("artist") as string,
  //     album: formData.get("album") as string,
  //     releaseDate: formData.get("releaseDate") as string,
  //     lyrics: formData.get("lyrics") as string,
  //     description: formData.get("description") as string,
  //   };

  //   console.log("reqbody: ", reqBody);

  // getSongIDbyLyricsUrl("https://genius.com/Green-day-sassafras-roots-lyrics");

  const songTableData = getSongTableDataByID(songID);

  if (songTableData === null) {
    res.status(500).render("pages/error", viewPage.error500PageOptions);
    return;
  }

  updateSongdataRecord({
    songID,
    songname: formData.title,
    artist_name: formData.artist,
    release_date: formData.releaseDate,
    album_name: formData.album,
    lyrics_url: songTableData.lyrics_url,
    album_art_image: uploadedFile
      ? path.relative(syncFolderPath, uploadedFile.path)
      : songTableData.album_art_image,
    album_art_image_link: songTableData.album_art_image_link,
    currentUnixTimestamp: songTableData.fetch_timestamp,
    defaultBookmarkStatus: songTableData.is_bookmarked,
    description: formData.description,
  });

  updateLyricUrlRecord({
    lyricsUrl: songTableData.lyrics_url,
    lyrics: formData.lyrics,
  });

  const playlistName = formData.playlistAdd.trim();

  if (playlistName.length > 0) {
    addPlaylistSongs(playlistName, songID);
  }

  // if there is one element in playlists and currentPlaylistBuffer then instead of string array only string will be returned so convertint those single striung to its array too
  const playlists = formData.playlists ? toArray(formData.playlists) : [];

  // const playlists: string[] = toArray(formData.playlists);

  // console.log("playlists: ", playlists);

  //   currentPlaylistBuffer can be undefined if there are no current playlists
  const currentPlaylistBuffer = formData.currentPlaylistBuffer
    ? toArray(formData.currentPlaylistBuffer)
    : [];

  // console.log("currentPlaylistBuffer: ", currentPlaylistBuffer);

  const playlistsToBeDeleted = currentPlaylistBuffer.filter(
    (ele) => !playlists.includes(ele)
  );

  // console.log("playlistsToBeDeleted: ", playlistsToBeDeleted);

  playlistsToBeDeleted.forEach((playlist) => {
    deletePlaylist_songsRecord(playlist, songID);
  });

  //   if (songData != null) {
  //     lyrics = getLyricsCache(songData.lyricsUrl) ?? "";
  //   }

  const queryObj: ReqQuery = req.query as ReqQuery;
  const { theme } = queryObj;

  res.redirect(`/view/${songID}?theme=${theme}`);
};
