import { upsertChangelogMain } from "../merge/function.js";
import type {
  KeywordTableData,
  MoreSongData,
  Playlists_songsTableData,
  SongData,
  SongDataTableData,
} from "../types/index.js";
import {
  keywordTableEnums,
  lyricsurlTableEnums,
  playlists_songsTableEnums,
  songDataTableEnums,
} from "./constants.js";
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

export const getSongID = (
  songData: SongDataTableData | { lyrics_url: string }
): string | null => {
  const songDataSelectQuery = `select ${songDataTableEnums.columns.id} from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.lyrics_url}=?`;

  const row = db.prepare(songDataSelectQuery).get(songData.lyrics_url) as any;

  if (row) {
    return row[`${songDataTableEnums.columns.id}`];
  } else {
    return null;
  }
};

export const getSongDataByID = (
  songID: string
): (SongData & MoreSongData) | null => {
  const selectQuery = `select * from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.id}=?`;
  const row: SongDataTableData | undefined = db
    .prepare(selectQuery)
    .get(songID) as SongDataTableData | undefined;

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
    is_bookmarked: is_bookmarked === 1,
  };
};

export const getSongTableDataByID = (
  songID: string
): SongDataTableData | null => {
  const selectQuery = `select * from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.id}=?`;
  const row: SongDataTableData | undefined = db
    .prepare(selectQuery)
    .get(songID) as SongDataTableData | undefined;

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
    fetch_timestamp,
  } = row;
  return row;
};

// export const getSongIDbyLyricsUrl = (lyrics_url: string) => {
//   const selectQuery = `select id from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.lyrics_url}=?`;
//   const songIDRow = db.prepare(selectQuery).get(lyrics_url) as { id: string };
//   if (!songIDRow) {
//     return null;
//   }

//   return songIDRow.id;

//   // console.log("songid: ", songID);
// };

export const updateSongdataRecord = (values: any) => {
  const songdataUpdateQuery =
    createUpdateQuery(
      songDataTableEnums.tablename,
      songDataTableEnums.columns,
      songDataTableEnums.columns.id
    ) + "returning *";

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
    defaultBookmarkStatus,
    description,
  } = values;

  // console.log("songDataupdate query: ", songdataUpdateQuery);

  const songUpdate = db.prepare(songdataUpdateQuery);

  const affectedRow = songUpdate.get(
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
    songID
  ) as Record<string, any>;

  upsertChangelogMain(songDataTableEnums, affectedRow);
};

export const updateLyricUrlRecord = (values: any) => {
  const { lyricsUrl, lyrics } = values;

  const lyricUrlUpdateQuery =
    createUpdateQuery(
      lyricsurlTableEnums.tablename,
      lyricsurlTableEnums.columns,
      lyricsurlTableEnums.columns.lyrics_url
    ) + "returning *";

  const lyricUrlUpdate = db.prepare(lyricUrlUpdateQuery);

  const affectedRow = lyricUrlUpdate.get(
    lyricsUrl,
    lyrics,
    lyricsUrl
  ) as Record<string, any>;

  upsertChangelogMain(lyricsurlTableEnums, affectedRow);
};

export const getAllKeywords = () => {
  const selectQuery = `select * from ${keywordTableEnums.tablename}`;
  const rows = db.prepare(selectQuery).all() as KeywordTableData[];

  // console.log('rows: ',rows)

  if (rows) {
    return rows;
  } else {
    return null;
  }
};

export const getAllSongs = (options?: {
  isSortByFetchedData: boolean;
  onlyBookmarks?: boolean;
}) => {
  // if(!options?.onlyBookmarks){
  //   options.onlyBookmarks=false
  // }
  let selectQuery: string;
  selectQuery = `select * from ${songDataTableEnums.tablename}`;
  if (options?.onlyBookmarks === true) {
    selectQuery += ` where ${songDataTableEnums.columns.is_bookmarked}=1`;
  }
  if (options?.isSortByFetchedData === true) {
    selectQuery += ` order by ${songDataTableEnums.columns.fetch_timestamp} desc`;
  }

  const rows = db.prepare(selectQuery).all() as any[];

  if (rows) {
    return rows;
  } else {
    return null;
  }
};

// this keyword is not for searching the one from genius but from already the song list so using artist and songname
export const getSongsByKeyword = (
  keyword: string,
  options?: { isSortByFetchedData: boolean; onlyBookmarks?: boolean }
) => {
  let selectQuery: string;

  selectQuery = `select * from ${songDataTableEnums.tablename}
     where (${songDataTableEnums.columns.songname} like  ? || '%' or ${songDataTableEnums.columns.songname} like  '% '|| ? || '%'
    or ${songDataTableEnums.columns.artist_name} like  ? || '%' or ${songDataTableEnums.columns.artist_name} like  '% '|| ? || '%' 
    )`;
  if (options?.onlyBookmarks === true) {
    selectQuery += ` and ${songDataTableEnums.columns.is_bookmarked}=1`;
  }
  if (options?.isSortByFetchedData === true) {
    selectQuery += `
     order by ${songDataTableEnums.columns.fetch_timestamp} desc`;
  }

  const rows = db
    .prepare(selectQuery)
    .all(keyword, keyword, keyword, keyword) as any[];
  // console.log('rows: ',rows)

  if (rows) {
    return rows;
  } else {
    return null;
  }
};

export const updateBookmarkStatusofSong = (
  bookmarkStatus: boolean,
  options: { keyword?: string; songID?: string }
) => {
  const bookmark_value = bookmarkStatus ? 1 : 0;

  if (options.songID) {
    const updateQuery =
      `update ${songDataTableEnums.tablename} set ${songDataTableEnums.columns.is_bookmarked}=${bookmark_value} where ${songDataTableEnums.columns.id}=?` +
      "returning *";
    const bookmarkStatusUpdate = db.prepare(updateQuery);

    const affectedRow = bookmarkStatusUpdate.get(options.songID) as Record<
      string,
      any
    >;

    upsertChangelogMain(songDataTableEnums, affectedRow);
  }

  if (options.keyword) {
    // const updateQuery = `update sd
    //  set ${songDataTableEnums.columns.is_bookmarked}=${bookmark_value}
    //  from ${songDataTableEnums.tablename} sd join ${keywordTableEnums.tablename} k
    //  on sd.${songDataTableEnums.columns.id} = k.${keywordTableEnums.columns.song_id}
    //  where k.${keywordTableEnums.columns.keywords}=?`

    //  const updateQuery = `update ${songDataTableEnums.tablename} as sd
    //  set ${songDataTableEnums.columns.is_bookmarked}=${bookmark_value}
    //  from ${songDataTableEnums.tablename} as sd join  ${keywordTableEnums.tablename} as k
    //  on sd.${songDataTableEnums.columns.id} = k.${keywordTableEnums.columns.song_id}
    //  where k.${keywordTableEnums.columns.keywords}=?`

    const updateQuery =
      `update ${songDataTableEnums.tablename} as sd 
     set ${songDataTableEnums.columns.is_bookmarked}=${bookmark_value} 
     where exists (
     select 1 
      from  ${keywordTableEnums.tablename} as k
      where sd.${songDataTableEnums.columns.id} = k.${keywordTableEnums.columns.song_id}
      and k.${keywordTableEnums.columns.keywords}=?
     )` + "returning *";

    const bookmarkStatusUpdate = db.prepare(updateQuery);

    const affectedRow = bookmarkStatusUpdate.get(options.keyword) as Record<
      string,
      any
    >;

    upsertChangelogMain(songDataTableEnums, affectedRow);
  }
};

export const deleteKeywordsTableRecordBySongID = (songID: string) => {
  const deleteQuery =
    `delete from ${keywordTableEnums.tablename} where ${keywordTableEnums.columns.song_id}=?` +
    "returning *";
  const keywordsDelete = db.prepare(deleteQuery);
  const affectedRows = keywordsDelete.all(songID) as Record<string, any>[];

  affectedRows.forEach((affectedRow) => {
    upsertChangelogMain(keywordTableEnums, affectedRow, true);
  });
};

export const deleteSongDataTableRecordBySongID = (songID: string) => {
  const deleteQuery =
    `delete from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.id}=?` +
    "returning *";
  const songDataDelete = db.prepare(deleteQuery);
  const affectedRow = songDataDelete.get(songID) as Record<string, any>;

  upsertChangelogMain(songDataTableEnums, affectedRow, true);
};

export const deleteLyricsTableRecordByLyricsUrl = (lyricsUrl: string) => {
  const deleteQuery =
    `delete from ${lyricsurlTableEnums.tablename} where ${lyricsurlTableEnums.columns.lyrics_url}=?` +
    "returning *";
  const lyricsDelete = db.prepare(deleteQuery);
  const affectedRow = lyricsDelete.get(lyricsUrl) as Record<string, any>;

  upsertChangelogMain(lyricsurlTableEnums, affectedRow, true);
};

export const addPlaylistSongs = (playlistName: string, song_id: string) => {
  try {
    const insertQuery =
      createInsertQuery(
        playlists_songsTableEnums.tablename,
        playlists_songsTableEnums.columns
      ) + "returning *";
    const affectedRow = db
      .prepare(insertQuery)
      .get(playlistName, song_id) as Record<string, any>;

    upsertChangelogMain(playlists_songsTableEnums, affectedRow);
  } catch (err) {
    console.log("err: ", err);
  }
};

export const getPlaylistsBySongID = (songID: string) => {
  const selectQuery = `select ${playlists_songsTableEnums.columns.name} from ${playlists_songsTableEnums.tablename} where ${playlists_songsTableEnums.columns.song_id}=?`;
  const row: { name: string }[] = db.prepare(selectQuery).all(songID) as {
    name: string;
  }[];
  // console.log("playliusts: ", row);

  return row;
};

export const getAllPlaylistNames = () => {
  const selectQuery = `select ${playlists_songsTableEnums.columns.name} from ${playlists_songsTableEnums.tablename} group by  ${playlists_songsTableEnums.columns.name}`;
  const row: { name: string }[] = db.prepare(selectQuery).all() as {
    name: string;
  }[];
  // console.log("playliusts total: ", row);

  return row;
};

export const getAllPlaylistNamesByKeyword = (keyword: string) => {
  const selectQuery = `select ${playlists_songsTableEnums.columns.name} from ${playlists_songsTableEnums.tablename} 
  where ${playlists_songsTableEnums.columns.name} like  ? || '%' or ${playlists_songsTableEnums.columns.name} like  '% '|| ? || '%'
  group by  ${playlists_songsTableEnums.columns.name} 
   `;
  const row: { name: string }[] = db
    .prepare(selectQuery)
    .all(keyword, keyword) as {
    name: string;
  }[];
  // console.log("playliusts total: ", row);

  return row;
};

export const getSongRecordsByPlaylistname = (playlistName: string) => {
  // having all column names of songdata table with alaias s and all seperated by comma
  const columnNames = Object.values(songDataTableEnums.columns)
    .map((ele) => `s.${ele}`)
    .join(",");

  const selectQuery = `select ${columnNames} from ${playlists_songsTableEnums.tablename}
   as p join ${songDataTableEnums.tablename} as s on p.${playlists_songsTableEnums.columns.song_id}=s.${songDataTableEnums.columns.id}
  where p.${playlists_songsTableEnums.columns.name}=? `;

  // console.log("selectQuery: ", selectQuery);

  const row = db.prepare(selectQuery).all(playlistName) as ({
    id: string;
  } & SongDataTableData)[];

  // console.log("songs from playliust: ", row);

  return row;
};

export const getSongRecordsByPlaylistnameAndKeyword = (
  playlistName: string,
  keyword: string
) => {
  // having all column names of songdata table with alaias s and all seperated by comma
  const columnNames = Object.values(songDataTableEnums.columns)
    .map((ele) => `s.${ele}`)
    .join(",");

  const selectQuery = `select ${columnNames} from ${playlists_songsTableEnums.tablename}
   as p join ${songDataTableEnums.tablename} as s on p.${playlists_songsTableEnums.columns.song_id}=s.${songDataTableEnums.columns.id}
  where p.${playlists_songsTableEnums.columns.name}=?
  and 
  (s.${songDataTableEnums.columns.songname} like  ? || '%' or s.${songDataTableEnums.columns.songname} like  '% '|| ? || '%'
    or s.${songDataTableEnums.columns.artist_name} like  ? || '%' or s.${songDataTableEnums.columns.artist_name} like  '% '|| ? || '%' 
    )
  `;

  // console.log("selectQuery: ", selectQuery);

  const row = db
    .prepare(selectQuery)
    .all(playlistName, keyword, keyword, keyword, keyword) as ({
    id: string;
  } & SongDataTableData)[];

  // console.log("songs from playliust: ", row);

  return row;
};

export const deletePlaylist_songsRecord = (
  playlistName: string,
  song_id: string
) => {
  try {
    const deleteQuery =
      `delete from ${playlists_songsTableEnums.tablename} where ${playlists_songsTableEnums.columns.name}=? and ${playlists_songsTableEnums.columns.song_id}=?` +
      "returning *";
    const affectedRow = db
      .prepare(deleteQuery)
      .get(playlistName, song_id) as Record<string, any>;
    upsertChangelogMain(playlists_songsTableEnums, affectedRow, true);
  } catch (err) {
    console.log("err: ", err);
  }
};

export const deletePlaylist_songsRecordBySongID = (song_id: string) => {
  try {
    const deleteQuery =
      `delete from ${playlists_songsTableEnums.tablename} where  ${playlists_songsTableEnums.columns.song_id}=?` +
      "returning *";
    const affectedRows = db.prepare(deleteQuery).all(song_id) as Record<
      string,
      any
    >[];

    affectedRows.forEach((affectedRow) => {
      upsertChangelogMain(playlists_songsTableEnums, affectedRow, true);
    });
  } catch (err) {
    console.log("err: ", err);
  }
};
