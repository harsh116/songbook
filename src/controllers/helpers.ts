import fs from "fs";

import type { MoreSongData, ReqQuery, SongData } from "../types/index.js";

import {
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
): Promise<(SongData & MoreSongData) | null> => {
  const songData = getSongDataCache(keyword);

  if (songData === null) {
    const songData_from_fetch = await fetchURLFromKeywords(keyword);
    const moreSongData = await fetchMoreSongData(keyword);

    const finalSongData = {
      ...songData_from_fetch,
      ...moreSongData,
    } as SongData & MoreSongData;
    if (songData_from_fetch !== null) {
      setSongDataCache(keyword, finalSongData);
    }

    return finalSongData;
  }

  return songData;
};

export const handleLyrics = async (
  url: string,
  songData: SongData,
): Promise<string | null> => {
  const lyrics = getLyricsCache(url);

  if (lyrics === null) {
    const lyrics_from_fetch = await fetchLyricsFromLink(url);

    if (lyrics_from_fetch !== null) {
      setLyricsCache(url, lyrics_from_fetch);
      fs.writeFileSync(
        `${lyricsDirectoryPath}/${songData.songname} - ${songData.artist}.txt`,
        lyrics_from_fetch,
      );
    }

    return lyrics_from_fetch;
  }

  return lyrics;
};
