// class SongDataCache {
//   keyword: string;
//   url: string;
//   constructor() {
//     this.keyword = "";
//     this.url = "";
//   }
// }

import { generateBase64OfImage, generateRandomString } from "../helpers.js";
import { upsertChangelogMain } from "../merge/function.js";
import type {
  KeywordTableData,
  LyricsUrlTableData,
  MoreSongData,
  SongData,
  SongDataTableData,
} from "../types/index.js";
import {
  keywordTableEnums,
  lyricsurlTableEnums,
  songDataTableEnums,
} from "./constants.js";
import { db } from "./db.js";
import {
  createInsertQuery,
  createUpdateQuery,
  getSongID,
  updateLyricUrlRecord,
  updateSongdataRecord,
} from "./helpers.js";

export const getSongDataCache = (
  keyword: string
): (SongData & MoreSongData) | null => {
  const selectQuery = `select * from ${keywordTableEnums.tablename} join ${songDataTableEnums.tablename} on ${keywordTableEnums.columns.song_id} = ${songDataTableEnums.columns.id} where ${keywordTableEnums.columns.keywords}=?`;

  const row: SongDataTableData | undefined = db
    .prepare(selectQuery)
    .get(keyword) as SongDataTableData | undefined;

  if (!row) {
    return null;
  }

  const {
    artist_name,
    lyrics_url,
    release_date,
    songname,
    album_name,
    album_art_image,
    is_bookmarked,
    description,
  } = row;
  return {
    artist: artist_name,
    lyricsUrl: lyrics_url,
    release_date,
    songname,
    album_art_image,
    album_name,
    description,
    is_bookmarked: is_bookmarked === 0 ? false : true,
  };
};

// insert new keyword and songData if songData already dont exist
export const setSongDataCache = (
  keyword: string,
  songData: SongDataTableData,
  replaceMode = false
): string => {
  const {
    artist_name,
    lyrics_url,
    release_date,
    songname,
    album_name,
    album_art_image,
    album_art_image_link,
    description,
  } = songData;

  try {
    const currentUnixTimestamp = Date.now();
    const defaultBookmarkStatus = 0;

    // const songID = generateRandomString(10);
    const songID = getSongID(songData);
    let finalSongID = songID ?? "";

    if (!songID) {
      finalSongID = generateRandomString(10);
      const songdataInsertQuery =
        createInsertQuery(
          songDataTableEnums.tablename,
          songDataTableEnums.columns
        ) + "returning *";
      const songdataInsert = db.prepare(songdataInsertQuery);

      const affectedRow = songdataInsert.get(
        finalSongID,
        songname,
        artist_name,
        release_date,
        album_name,
        lyrics_url,
        album_art_image,
        album_art_image_link,
        currentUnixTimestamp,
        defaultBookmarkStatus,
        description
      ) as Record<string, any>;

      upsertChangelogMain(songDataTableEnums, affectedRow);
    }

    if (replaceMode) {
      updateSongdataRecord({
        songID,
        songname,
        artist_name,
        release_date,
        album_name,
        lyrics_url,
        album_art_image,
        album_art_image_link,
        currentUnixTimestamp,
        defaultBookmarkStatus,
        description,
      });

      return songID || "";
    }

    // const insertQuery = `insert into keyword (keywords, songname, artist_name, release_date,album_name,lyrics_url,album_art_image,album_art_image_link, fetch_timestamp) values (?,?,?,?,?,?,?,?,?)`;

    const keywordInsertQuery =
      createInsertQuery(
        keywordTableEnums.tablename,
        keywordTableEnums.columns
      ) + "returning *";

    const keywordInsert = db.prepare(keywordInsertQuery);

    const affectedRow = keywordInsert.get(keyword, finalSongID) as Record<
      string,
      any
    >;

    upsertChangelogMain(keywordTableEnums, affectedRow);

    return finalSongID;
  } catch (err) {
    console.log("err: ", err);
    return "";
  }
};

export const getLyricsCache = (lyricsUrl: string): string | null => {
  try {
    const selectQuery = `select * from ${lyricsurlTableEnums.tablename} where ${lyricsurlTableEnums.columns.lyrics_url}=?`;

    const row: LyricsUrlTableData | undefined = db
      .prepare(selectQuery)
      .get(lyricsUrl) as LyricsUrlTableData | undefined;

    if (!row) {
      return null;
    }

    const { lyrics } = row;
    return lyrics;
  } catch (err) {
    console.log("err: ", err);
    return null;
  }
};

export const setLyricsCache = (
  lyricsUrl: string,
  lyrics: string,
  replaceMode = false
) => {
  // const { artist, lyricsUrl, release_date, songname } = songData;

  // const insertQuery = `insert into lyricsUrl (lyrics_url,lyrics) values (?,?)`;

  if (replaceMode) {
    updateLyricUrlRecord({ lyricsUrl, lyrics });
    return;
  }

  const insertQuery =
    createInsertQuery(
      lyricsurlTableEnums.tablename,
      lyricsurlTableEnums.columns
    ) + "returning *";

  const insert = db.prepare(insertQuery);

  const affectedRow = insert.get(lyricsUrl, lyrics) as Record<string, any>;

  upsertChangelogMain(lyricsurlTableEnums, affectedRow);
};
