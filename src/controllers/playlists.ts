import type { Request, Response } from "express";
import type { ReqQuery, SongDataTableData } from "../types/index.js";
import {
  getAllPlaylistNames,
  getAllPlaylistNamesByKeyword,
  getSongRecordsByPlaylistname,
  getSongRecordsByPlaylistnameAndKeyword,
} from "../database/helpers.js";
import { generateBase64OfImage } from "../helpers.js";
import { historyPage } from "./constants.js";
import { defaultAlbumCoverPath, syncFolderPath } from "../constants.js";
import path from "path";

interface PlaylistPageObject {
  songPageTitle: string;
  description: string;
  artist_image_base64: string;
  songDataViewLink: string;
}

export const playlists = (req: Request, res: Response) => {
  try {
    const queryObj: ReqQuery = req.query as ReqQuery;

    const { keyword, theme } = queryObj;

    let playlistsNames: { name: string }[];

    if (!keyword || keyword.length === 0) {
      playlistsNames = getAllPlaylistNames();
    } else {
      playlistsNames = getAllPlaylistNamesByKeyword(keyword);
    }

    const playlistPageData = playlistsNames.map((playlistName) => {
      const placeHolderImage = defaultAlbumCoverPath;
      const songDataRecords = getSongRecordsByPlaylistname(playlistName.name);

      console.log("songDataRecords: ", songDataRecords);

      const isAlbumArtAvailable =
        songDataRecords.length > 0 &&
        songDataRecords[0]!.album_art_image?.length > 0;
      const album_art_image = isAlbumArtAvailable
        ? path.resolve(syncFolderPath, songDataRecords[0]!.album_art_image)
        : placeHolderImage;
      let artist_image_base64 = album_art_image;
      if (isAlbumArtAvailable) {
        artist_image_base64 = generateBase64OfImage(album_art_image);
      }
      const obj: PlaylistPageObject = {
        songPageTitle: playlistName.name,
        description: `Contains ${songDataRecords.length} songs`,
        artist_image_base64,
        songDataViewLink: `/playlist/${encodeURIComponent(playlistName.name)}`,
      };

      return obj;
    });

    //   if (songs === null) {
    //     // res.render("pages/error");
    //     res.status(500).render("pages/error", historyPage.error500PageOptions);
    //     return;
    //   }

    let baseURLPath = `/playlists`;
    if (keyword) {
      baseURLPath += `?keyword=${keyword}`;
    }

    res.render("pages/playlists", {
      // bookmarkPageData,
      playlistPageData,
      keyword,
      isLightTheme: theme === "light",
      baseURLPath,
    });
  } catch (err) {
    console.log("err: ", err);
    res.status(500).render("pages/error", historyPage.error500PageOptions);
  }
};

export const playlistSongs = (req: Request, res: Response) => {
  const { playlistName } = req.params as { playlistName: string };

  //   console.log("playlistName: ", playlistName);

  const queryObj: ReqQuery = req.query as ReqQuery;

  const { keyword, theme } = queryObj;

  let songs:
    | ({
        id: string;
      } & SongDataTableData)[]
    | null = [];
  if (!keyword || keyword.length === 0) {
    songs = getSongRecordsByPlaylistname(playlistName);
  } else {
    songs = getSongRecordsByPlaylistnameAndKeyword(playlistName, keyword);
  }

  if (songs === null) {
    // res.render("pages/error");
    res.status(500).render("pages/error", historyPage.error500PageOptions);
    return;
  }

  const playlistSongsData = songs.map((songData) => {
    const songPageTitle = `${songData?.songname ?? "Untitled"} - ${
      songData?.artist_name ?? "Untitled"
    } Lyrics`;

    const artist_image_base64 = generateBase64OfImage(
      path.resolve(syncFolderPath, songData.album_art_image)
    );

    const fetchTimeStamp = songData.fetch_timestamp;
    const date = new Date(fetchTimeStamp ?? 0);
    const timestampDisplayString = date.toLocaleString("en-GB");

    const description = `Fetched on  ${timestampDisplayString}`;

    return {
      ...songData,
      songPageTitle,
      artist_image_base64,
      description,
      songDataViewLink: `/view/${songData.id}`,
    };
  });

  let baseURLPath = `/playlist/${encodeURIComponent(playlistName)}`;
  if (keyword) {
    baseURLPath += `?keyword=${keyword}`;
  }

  res.render("pages/playlist-songs", {
    playlistSongsData,
    keyword,
    isLightTheme: theme === "light",
    baseURLPath,
    playlistName,
  });
};
