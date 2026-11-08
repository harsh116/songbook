import Database from "better-sqlite3";
import { albumArtDirectoryPath, customAlbumArtDirectoryPath, databaseDirectoryPath, databaseFilepath, lyricsDirectoryPath, syncFolderPath, } from "../constants.js";
import fs from "fs";
import { keywordTableEnums, lyricsurlTableEnums, playlists_songsTableEnums, songDataTableEnums, } from "./constants.js";
import { changeLogDb, syncLogDb } from "../merge/db.js";
// import type {Database} from "better-sqlite3";
const createDirectories = () => {
    fs.mkdirSync(databaseDirectoryPath, { recursive: true });
    fs.mkdirSync(lyricsDirectoryPath, { recursive: true });
    fs.mkdirSync(albumArtDirectoryPath, { recursive: true });
    fs.mkdirSync(customAlbumArtDirectoryPath, { recursive: true });
    fs.mkdirSync(syncFolderPath, { recursive: true });
};
createDirectories();
const db = new Database(databaseFilepath);
db.pragma("journal_mode = WAL");
const createTablesIfNotExist = () => {
    const createKeyWordTableQuery = `create table if not exists ${keywordTableEnums.tablename} (
    ${keywordTableEnums.columns.keywords} text primary key not null,
    ${keywordTableEnums.columns.song_id} text,
    FOREIGN KEY (${keywordTableEnums.columns.song_id}) REFERENCES ${songDataTableEnums.tablename} (${songDataTableEnums.columns.id})
    on delete cascade

    )`;
    const createSongDataTableQuery = `create table if not exists ${songDataTableEnums.tablename} (
    ${songDataTableEnums.columns.id} text primary key not null,
    ${songDataTableEnums.columns.songname} text,
    ${songDataTableEnums.columns.artist_name} text,
    ${songDataTableEnums.columns.release_date} text,
    ${songDataTableEnums.columns.album_name} text,
    ${songDataTableEnums.columns.lyrics_url} text,
    ${songDataTableEnums.columns.album_art_image} text,
    ${songDataTableEnums.columns.album_art_image_link} text,
    ${songDataTableEnums.columns.fetch_timestamp} integer,
    ${songDataTableEnums.columns.is_bookmarked} integer DEFAULT 0,
    ${songDataTableEnums.columns.description} text
    

    )`;
    // FOREIGN KEY (${lyricsurlTableEnums.columns.lyrics_url}) REFERENCES ${lyricsurlTableEnums.tablename} (${lyricsurlTableEnums.columns.lyrics_url})
    // on delete cascade
    // FOREIGN KEY (lyrics_url) REFERENCES lyricsUrl(lyrics_url)
    const createLyricsUrlTableQuery = `create table if not exists ${lyricsurlTableEnums.tablename} (
      ${lyricsurlTableEnums.columns.lyrics_url} text primary key not null,
      ${lyricsurlTableEnums.columns.lyrics} text
    )`;
    const createPlaylists_songsTableQuery = `create table if not exists ${playlists_songsTableEnums.tablename} (
    ${playlists_songsTableEnums.columns.name} text not null,
    ${playlists_songsTableEnums.columns.song_id} text not null,
    primary key (${playlists_songsTableEnums.columns.name},${playlists_songsTableEnums.columns.song_id}),
    FOREIGN KEY (${playlists_songsTableEnums.columns.song_id}) REFERENCES ${songDataTableEnums.tablename} (${songDataTableEnums.columns.id})
    on delete cascade
  )`;
    db.exec(createKeyWordTableQuery);
    db.exec(createSongDataTableQuery);
    db.exec(createLyricsUrlTableQuery);
    db.exec(createPlaylists_songsTableQuery);
    // db.close();
};
createTablesIfNotExist();
// Function to safely close the database
function shutdown() {
    console.log("Closing database connection...");
    // try {
    // 1. Force a checkpoint to merge all pending WAL frames into the main .db file
    // const status = db.pragma("wal_checkpoint(TRUNCATE)");
    db.close();
    changeLogDb.close();
    syncLogDb.close();
    process.exit(0);
    // } catch (err) {
    //   console.error("Failed to merge WAL files on exit:", err);
    // } finally {
    //   process.exit(0);
    // }
}
// Listen for termination signals
process.on("SIGINT", shutdown); // Standard Ctrl+C
process.on("SIGTERM", shutdown);
// const keepAlive = setInterval(() => {}, 1000 << 20);
export { db };
//# sourceMappingURL=db.js.map