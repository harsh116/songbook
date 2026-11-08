import type { MoreSongData, SongData, SongDataTableData } from "../types/index.js";
export declare const getSongDataCache: (keyword: string) => (SongData & MoreSongData) | null;
export declare const setSongDataCache: (keyword: string, songData: SongDataTableData, replaceMode?: boolean) => string;
export declare const getLyricsCache: (lyricsUrl: string) => string | null;
export declare const setLyricsCache: (lyricsUrl: string, lyrics: string, replaceMode?: boolean) => void;
//# sourceMappingURL=cache.d.ts.map