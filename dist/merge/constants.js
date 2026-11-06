import { keywordTableEnums, lyricsurlTableEnums, playlists_songsTableEnums, songDataTableEnums, } from "../database/constants.js";
export const changelogDbFilenamePrefix = "changelog";
export const synclogDbFilename = "synclog.db";
export const device = {
    id: null,
};
export const changelogEnums = {
    tablename: "changelog",
    columns: {
        timestamp: "timestamp",
        id: "id",
        value: "value",
        table_name: "table_name",
    },
};
export const synclogEnums = {
    tablename: "synclog",
    columns: {
        timestamp: "timestamp",
        deviceID: "deviceID",
    },
};
export const tablenameToEnumMap = {
    [keywordTableEnums.tablename]: keywordTableEnums,
    [songDataTableEnums.tablename]: songDataTableEnums,
    [lyricsurlTableEnums.tablename]: lyricsurlTableEnums,
    [playlists_songsTableEnums.tablename]: playlists_songsTableEnums,
};
//# sourceMappingURL=constants.js.map