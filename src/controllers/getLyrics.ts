import type { Request, Response } from "express";
import { fetchLyricsFromLink, fetchURLFromKeywords } from "../helpers.js";
import type { ReqQuery, SongData } from "../types/index.js";

const handleURL = async (keyword: string): Promise<SongData | null> => {
  const lyricurl_from_fetch = await fetchURLFromKeywords(keyword);

  return lyricurl_from_fetch;
};

const handleLyrics = async (url: string): Promise<string | null> => {
  const lyrics_from_fetch = await fetchLyricsFromLink(url);

  return lyrics_from_fetch;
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

    console.log("songData: ", songData);

    if (!songData) {
      res.status(404).json({ message: "cant get lyrics url" });
      return;
    }

    // if (!songData) {
    //   throw new Error("cant get lyrics url");
    // }

    const lyrics = await handleLyrics(songData.lyricsUrl);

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
  }
};
