import type { SongData, SongDataTableData } from "../types/index.js";
import { songDataTableEnums } from "./constants.js";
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

export const getSongID = (songData: SongDataTableData): string | null => {
  const songDataSelectQuery = `select ${songDataTableEnums.columns.id} from ${songDataTableEnums.tablename} where ${songDataTableEnums.columns.lyrics_url}=?`;

  const row = db.prepare(songDataSelectQuery).get(songData.lyrics_url) as any;

  if (row) {
    return row[`${songDataTableEnums.columns.id}`];
  } else {
    return null;
  }
};
