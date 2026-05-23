import fs from "fs";

import type {
  KeywordTableData,
  MoreSongData,
  ReqQuery,
  SongData,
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
  keyword: string
): Promise<(SongData & MoreSongData) | null> => {
  const songData = getSongDataCache(keyword);
  let album_art_image_filelPath = "";

  if (songData === null) {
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
      const recordData: KeywordTableData = {
        songname,
        album_art_image_link: album_art_image,
        artist_name: artist,
        album_name: moreSongData?.album_name ?? "",
        keyword,
        lyrics_url: lyricsUrl,
        release_date,
        album_art_image: album_art_image_filelPath,
      };
      setSongDataCache(keyword, recordData);
    }

    // returned songdata need local file path link and not need remote one
    finalSongData.album_art_image = album_art_image_filelPath;

    return finalSongData;
  }

  return songData;
};

export const handleLyrics = async (
  url: string,
  songData: SongData
): Promise<string | null> => {
  const lyrics = getLyricsCache(url);

  if (lyrics === null) {
    const lyrics_from_fetch = await fetchLyricsFromLink(url);

    if (lyrics_from_fetch !== null) {
      setLyricsCache(url, lyrics_from_fetch);
      fs.writeFileSync(
        `${lyricsDirectoryPath}/${songData.songname} - ${songData.artist}.txt`,
        lyrics_from_fetch
      );
    }

    return lyrics_from_fetch;
  }

  return lyrics;
};
