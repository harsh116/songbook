import fs from "fs";

import type {
  KeywordTableData,
  MoreSongData,
  ReqQuery,
  SongData,
  SongDataTableData,
} from "../types/index.js";

import {
  downloadAlbumArt,
  fetchLyricsFromLink,
  fetchMoreSongData,
  fetchURLFromKeywords,
} from "../helpers.js";

import {
  getLyricsCache,
  getSongDataCache,
  setLyricsCache,
  setSongDataCache,
} from "../database/cache.js";
import { lyricsDirectoryPath } from "../constants.js";

export const handleURL = async (
  keyword: string,
  refetchmode = false
): Promise<(SongData & MoreSongData) | null> => {
  const songData = getSongDataCache(keyword);
  let album_art_image_filelPath = "";

  if (songData === null || refetchmode) {
    const songData_from_fetch = await fetchURLFromKeywords(keyword);

    const moreSongData = await fetchMoreSongData(keyword);

    const finalSongData = {
      ...songData_from_fetch,
      ...moreSongData,
    } as SongData & MoreSongData;
    if (songData_from_fetch !== null) {
      const { songname, album_art_image, artist, lyricsUrl, release_date } =
        songData_from_fetch as SongData;

      try {
        album_art_image_filelPath = await downloadAlbumArt(album_art_image);
      } catch (err) {
        console.log("err: ", err);
        album_art_image_filelPath = "";
      }
      const recordData: SongDataTableData = {
        songname,
        album_art_image_link: album_art_image,
        artist_name: artist,
        album_name: moreSongData?.album_name ?? "",
        // keyword,
        lyrics_url: lyricsUrl,
        release_date,
        description: "",
        album_art_image: album_art_image_filelPath,
      };
      setSongDataCache(keyword, recordData, refetchmode);
    }

    // returned songdata need local file path link and not need remote one
    finalSongData.album_art_image = album_art_image_filelPath;

    return finalSongData;
  }

  return songData;
};

export const handleLyrics = async (
  url: string,
  songData: SongData,
  refetchmode = false
): Promise<string | null> => {
  const lyrics = getLyricsCache(url);

  if (lyrics === null || refetchmode) {
    const lyrics_from_fetch = await fetchLyricsFromLink(url);

    console.log("lyrics fetched: ", lyrics_from_fetch?.substring(0, 10));

    if (lyrics_from_fetch !== null) {
      setLyricsCache(url, lyrics_from_fetch, refetchmode);
      fs.writeFileSync(
        `${lyricsDirectoryPath}/${songData.songname} - ${songData.artist}.txt`,
        lyrics_from_fetch
      );
    }

    return lyrics_from_fetch;
  }

  return lyrics;
};
