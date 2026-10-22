import type { MoreSongData, SongData } from "./types/index.js";
export declare function generateRandomString(length: number): string;
export declare function generateBase64OfImage(filePath: string, isImgSrcAttachable?: boolean): string;
export declare const toArray: (element: string | string[]) => string[];
export declare function fetchMoreSongData(keyword: string): Promise<MoreSongData | null>;
export declare function fetchLyricsFromLink(url: string): Promise<string | null>;
export declare function fetchURLFromKeywords(keyword: string): Promise<SongData | null>;
export declare function downloadAlbumArt(link: string): Promise<string>;
//# sourceMappingURL=helpers.d.ts.map