import type { MoreSongData, SongData } from "./types/index.js";
export declare function fetchMoreSongData(keyword: string): Promise<MoreSongData | null>;
export declare function fetchLyricsFromLink(url: string): Promise<string | null>;
export declare function fetchURLFromKeywords(keyword: string): Promise<SongData | null>;
//# sourceMappingURL=helpers.d.ts.map