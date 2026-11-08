// import type { tableEnum } from "../types/index.js";
export const keywordTableEnums = {
    tablename: "keyword",
    columns: {
        keywords: "keywords",
        song_id: "song_id",
    },
    primaryKey: ["keywords"],
};
export const songDataTableEnums = {
    tablename: "songdata",
    columns: {
        id: "id",
        songname: "songname",
        artist_name: "artist_name",
        release_date: "release_date",
        album_name: "album_name",
        lyrics_url: "lyrics_url",
        album_art_image: "album_art_image",
        album_art_image_link: "album_art_image_link",
        fetch_timestamp: "fetch_timestamp",
        is_bookmarked: "is_bookmarked",
        description: "description",
    },
    primaryKey: ["id"],
};
export const lyricsurlTableEnums = {
    tablename: "lyricsUrl",
    columns: {
        lyrics_url: "lyrics_url",
        lyrics: "lyrics",
    },
    primaryKey: ["lyrics_url"],
};
export const playlists_songsTableEnums = {
    tablename: "playlists_songs",
    columns: {
        name: "name",
        song_id: "song_id",
    },
    primaryKey: ["name", "song_id"],
};
//# sourceMappingURL=constants.js.map