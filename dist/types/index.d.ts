export interface ReqQuery {
    keyword?: string;
    refetch?: string;
    theme?: string;
    bookmark?: string;
}
export interface SongData {
    songname: string;
    lyricsUrl: string;
    artist: string;
    release_date: string;
    album_art_image: string;
    is_bookmarked: boolean;
}
export interface MoreSongData {
    album_name: string;
    description: string;
}
export interface KeywordTableData {
    keywords: string;
    song_id: string;
}
export interface SongDataTableData {
    songname: string;
    lyrics_url: string;
    artist_name: string;
    release_date: string;
    album_name: string;
    album_art_image: string;
    album_art_image_link: string;
    description: string;
    fetch_timestamp?: number;
    is_bookmarked?: number;
}
export interface LyricsUrlTableData {
    lyrics_url: string;
    lyrics: string;
}
export interface Playlists_songsTableData {
    name: string;
    song_id: string;
}
export interface ErrorPageObject {
    title: string;
    errorHttpCode: string;
    errorHeading: string;
    errorMessage: string;
}
export interface TableEnum {
    tablename: string;
    columns: Record<string, string>;
    primaryKey: string[];
}
//# sourceMappingURL=index.d.ts.map