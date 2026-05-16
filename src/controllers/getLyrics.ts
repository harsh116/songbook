import type { Request, Response } from "express";
import fs from "fs";

import {
  fetchLyricsFromLink,
  fetchMoreSongData,
  fetchURLFromKeywords,
} from "../helpers.js";
import type { MoreSongData, ReqQuery, SongData } from "../types/index.js";
import {
  getLyricsCache,
  getSongDataCache,
  setLyricsCache,
  setSongDataCache,
} from "../database/cache.js";
import { lyricsDirectoryPath } from "../constants.js";

const handleURL = async (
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

const handleLyrics = async (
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

export const getLyrics = async (req: Request, res: Response) => {
  console.log("getLyrics");

  const queryObj: ReqQuery = req.query as ReqQuery;

  const { keyword } = queryObj;
  try {
    if (!keyword) {
      res.status(400).json({ message: "no keyword" });
      return;
    }

    const songData = await handleURL(keyword);

    // const album_name = moreSongData?.album_name ?? "";

    console.log("songData: ", songData);

    if (!songData) {
      res.status(404).json({ message: "cant get lyrics url" });
      return;
    }

    // if (!songData) {
    //   throw new Error("cant get lyrics url");
    // }

    const lyrics = await handleLyrics(songData.lyricsUrl, songData);

    // if (lyrics === null) {
    //   throw new Error("cant get lyrics");
    // }

    if (!lyrics) {
      res.status(404).json({ message: "cant get lyrics" });
      return;
    }

    // const encoded_keyword= encodeURIC
    // fs.writeFileSync(`parsedLyrics_${keyword}.txt`,lyrics)

    const responseData = { ...songData, lyrics };

    // res.json({ lyrics });
    // res.json(lyrics);
    res.json(responseData);
  } catch (err) {
    console.log("err: ", err);
    res.status(500).json({ message: "something wrong" });
  } finally {
  }
};
