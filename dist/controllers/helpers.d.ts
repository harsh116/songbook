import type { MoreSongData, SongData } from "../types/index.js";
export declare const handleURL: (keyword: string, refetchmode?: boolean) => Promise<(SongData & MoreSongData) | null>;
export declare const handleLyrics: (url: string, songData: SongData, refetchmode?: boolean) => Promise<string | null>;
//# sourceMappingURL=helpers.d.ts.map