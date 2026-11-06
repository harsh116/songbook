import { keywordTableEnums, lyricsurlTableEnums, playlists_songsTableEnums, songDataTableEnums } from "../database/constants.js";
export declare const changelogDbFilenamePrefix = "changelog";
export declare const synclogDbFilename = "synclog.db";
export declare const device: {
    id: string | null;
};
export declare const changelogEnums: {
    tablename: string;
    columns: {
        timestamp: string;
        id: string;
        value: string;
        table_name: string;
    };
};
export declare const synclogEnums: {
    tablename: string;
    columns: {
        timestamp: string;
        deviceID: string;
    };
};
export declare const tablenameToEnumMap: {
    [keywordTableEnums.tablename]: {
        tablename: string;
        columns: {
            keywords: string;
            song_id: string;
        };
        primaryKey: string[];
    };
    [songDataTableEnums.tablename]: {
        tablename: string;
        columns: {
            id: string;
            songname: string;
            artist_name: string;
            release_date: string;
            album_name: string;
            lyrics_url: string;
            album_art_image: string;
            album_art_image_link: string;
            fetch_timestamp: string;
            is_bookmarked: string;
            description: string;
        };
        primaryKey: string[];
    };
    [lyricsurlTableEnums.tablename]: {
        tablename: string;
        columns: {
            lyrics_url: string;
            lyrics: string;
        };
        primaryKey: string[];
    };
    [playlists_songsTableEnums.tablename]: {
        tablename: string;
        columns: {
            name: string;
            song_id: string;
        };
        primaryKey: string[];
    };
};
//# sourceMappingURL=constants.d.ts.map