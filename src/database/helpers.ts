import type { SongData, SongDataTableData } from "../types/index.js";
import { lyricsurlTableEnums, songDataTableEnums } from "./constants.js";
import { db } from "./db.js";

export const createInsertQuery = (
  tableName: string,
  columnNameEnums: Object
): string => {
  const columnNameList = Object.values(columnNameEnums);
  const columnNameListString = columnNameList.join(",");
  const valuePlaceholderArray = new Array(columnNameList.length).fill("?");
  const valuePlaceholderString = valuePlaceholderArray.join(",");
  const insertQuery = `insert into ${tableName} (${columnNameListString}) values (${valuePlaceholderString})`;
  return insertQuery;
};

export const createUpdateQuery = (
  tableName: string,
  columnNameEnums: Object,
  keyColumnName: string
): string => {
  const columnNameList = Object.values(columnNameEnums);
  const columnNameListString = columnNameList.join("=?, ") + "=? ";
  //   const valuePlaceholderArray = new Array(columnNameList.length).fill("?");
  //   const valuePlaceholderString = valuePlaceholderArray.join(",");
  const updateQuery = `update ${tableName} set ${columnNameListString} where ${keyColumnName}=?`;
  return updateQuery;
};

export const getSongID = (songData: SongDataTableData): string | null => {
  const songDataSelectQuery = `select ${songDataTableEnums.columns.id} from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.lyrics_url}=?`;

  const row = db.prepare(songDataSelectQuery).get(songData.lyrics_url) as any;

  if (row) {
    return row[`${songDataTableEnums.columns.id}`];
  } else {
    return null;
  }
};

export const updateSongdataRecord = (values: any) => {
  const songdataUpdateQuery = createUpdateQuery(
    songDataTableEnums.tablename,
    songDataTableEnums.columns,
    songDataTableEnums.columns.id
  );

  const {
    songID,
    songname,
    artist_name,
    release_date,
    album_name,
    lyrics_url,
    album_art_image,
    album_art_image_link,
    currentUnixTimestamp,
  } = values;

  // console.log("songDataupdate query: ", songdataUpdateQuery);

  const songUpdate = db.prepare(songdataUpdateQuery);

  songUpdate.run(
    songID,
    songname,
    artist_name,
    release_date,
    album_name,
    lyrics_url,
    album_art_image,
    album_art_image_link,
    currentUnixTimestamp,
    songID
  );
};

export const updateLyricUrlRecord = (values: any) => {
  const { lyricsUrl, lyrics } = values;

  const lyricUrlUpdateQuery = createUpdateQuery(
    lyricsurlTableEnums.tablename,
    lyricsurlTableEnums.columns,
    lyricsurlTableEnums.columns.lyrics_url
  );

  const lyricUrlUpdate = db.prepare(lyricUrlUpdateQuery);

  lyricUrlUpdate.run(lyricsUrl, lyrics, lyricsUrl);
};

export const getAllSongs=()=>{
  const selectQuery = `select * from ${songDataTableEnums.tablename}`

  const rows=db.prepare(selectQuery).all() as any[]

    if (rows) {
    return rows
  } else {
    return null;
  }

}
