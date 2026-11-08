import { getAllSongs, getSongsByKeyword } from "../database/helpers.js";
import { generateBase64OfImage } from "../helpers.js";
import { historyPage } from "./constants.js";
import { syncFolderPath } from "../constants.js";
import path from "path";
export const bookmarks = (req, res) => {
    const queryObj = req.query;
    const { keyword, theme } = queryObj;
    let songs = [];
    if (!keyword || keyword.length === 0) {
        songs = getAllSongs({
            isSortByFetchedData: true,
            onlyBookmarks: true,
        });
    }
    else {
        songs = getSongsByKeyword(keyword, {
            isSortByFetchedData: true,
            onlyBookmarks: true,
        });
    }
    if (songs === null) {
        // res.render("pages/error");
        res.status(500).render("pages/error", historyPage.error500PageOptions);
        return;
    }
    const bookmarkPageData = songs.map((songData) => {
        const songPageTitle = `${songData?.songname ?? "Untitled"} - ${songData?.artist_name ?? "Untitled"} Lyrics`;
        const artist_image_base64 = generateBase64OfImage(path.resolve(syncFolderPath, songData.album_art_image));
        const fetchTimeStamp = songData.fetch_timestamp;
        const date = new Date(fetchTimeStamp);
        const timestampDisplayString = date.toLocaleString("en-GB");
        const description = `Fetched on  ${timestampDisplayString}`;
        return {
            ...songData,
            songPageTitle,
            artist_image_base64,
            description,
            songDataViewLink: `/view/${songData.id}`,
        };
    });
    let baseURLPath = `/bookmarks`;
    if (keyword) {
        baseURLPath += `?keyword=${keyword}`;
    }
    res.render("pages/bookmarks", {
        bookmarkPageData,
        keyword,
        isLightTheme: theme === "light",
        baseURLPath,
    });
};
//# sourceMappingURL=bookmarks.js.map