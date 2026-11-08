import type { KeywordTableData, MoreSongData, SongData, SongDataTableData } from "../types/index.js";
export declare const createInsertQuery: (tableName: string, columnNameEnums: Object) => string;
export declare const createUpdateQuery: (tableName: string, columnNameEnums: Object, keyColumnName: string) => string;
export declare const getSongID: (songData: SongDataTableData | {
    lyrics_url: string;
}) => string | null;
export declare const getSongDataByID: (songID: string) => (SongData & MoreSongData) | null;
export declare const getSongTableDataByID: (songID: string) => SongDataTableData | null;
export declare const updateSongdataRecord: (values: any) => void;
export declare const updateLyricUrlRecord: (values: any) => void;
export declare const getAllKeywords: () => KeywordTableData[] | null;
export declare const getAllSongs: (options?: {
    isSortByFetchedData: boolean;
    onlyBookmarks?: boolean;
}) => any[] | null;
export declare const getSongsByKeyword: (keyword: string, options?: {
    isSortByFetchedData: boolean;
    onlyBookmarks?: boolean;
}) => any[] | null;
export declare const updateBookmarkStatusofSong: (bookmarkStatus: boolean, options: {
    keyword?: string;
    songID?: string;
}) => void;
export declare const deleteKeywordsTableRecordBySongID: (songID: string) => void;
export declare const deleteSongDataTableRecordBySongID: (songID: string) => void;
export declare const deleteLyricsTableRecordByLyricsUrl: (lyricsUrl: string) => void;
export declare const addPlaylistSongs: (playlistName: string, song_id: string) => void;
export declare const getPlaylistsBySongID: (songID: string) => {
    name: string;
}[];
export declare const getAllPlaylistNames: () => {
    name: string;
}[];
export declare const getAllPlaylistNamesByKeyword: (keyword: string) => {
    name: string;
}[];
export declare const getSongRecordsByPlaylistname: (playlistName: string) => ({
    id: string;
} & SongDataTableData)[];
export declare const getSongRecordsByPlaylistnameAndKeyword: (playlistName: string, keyword: string) => ({
    id: string;
} & SongDataTableData)[];
export declare const deletePlaylist_songsRecord: (playlistName: string, song_id: string) => void;
export declare const deletePlaylist_songsRecordBySongID: (song_id: string) => void;
//# sourceMappingURL=helpers.d.ts.map