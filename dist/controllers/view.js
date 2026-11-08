import { getAllKeywords, getAllPlaylistNames, getPlaylistsBySongID, getSongDataByID, getSongRecordsByPlaylistname, updateBookmarkStatusofSong, } from "../database/helpers.js";
import { viewPage } from "./constants.js";
import { handleLyrics } from "./helpers.js";
import { generateBase64OfImage } from "../helpers.js";
import { getLyricsCache } from "../database/cache.js";
import { syncFolderPath } from "../constants.js";
import path from "path";
export const view = async (req, res) => {
    const { songID } = req.params;
    const queryObj = req.query;
    const { keyword, refetch, theme, bookmark } = queryObj;
    try {
        if (bookmark && songID) {
            const newBookmarkStatus = bookmark === "true";
            updateBookmarkStatusofSong(newBookmarkStatus, { songID });
        }
        if (!songID) {
            res.status(400).render("pages/error", viewPage.error400PageOptions);
            return;
        }
        const songData = getSongDataByID(songID);
        const resTitle = `${songData?.songname ?? "Untitled"} - ${songData?.artist ?? "Untitled"} Lyrics`;
        if (!songData) {
            // res.status(404).json({ message: "cant get lyrics url" });
            res
                .status(404)
                .render("pages/error", viewPage.errorSongData404PageOptions);
            return;
        }
        const refetchmode = refetch === "true" ? true : false;
        const lyrics = await handleLyrics(songData.lyricsUrl, songData, refetchmode);
        if (!lyrics) {
            // res.status(404).json({ message: "cant get lyrics" });
            res.status(404).render("pages/error", viewPage.errorLyrics404PageOptions);
            return;
        }
        // const encoded_keyword= encodeURIC
        // fs.writeFileSync(`parsedLyrics_${keyword}.txt`,lyrics)
        // const responseData = { ...songData, lyrics };
        songData.album_art_image = generateBase64OfImage(path.resolve(syncFolderPath, songData.album_art_image));
        const baseURLPath = `/view/${songID}`;
        const refetchURLPath = `${baseURLPath}?refetch=true&theme=${theme ?? "dark"}`;
        const editURLPath = `/edit/${songID}?theme=${theme ?? "dark"}`;
        const keywords_historyData = getAllKeywords() ?? [];
        const keywords_history = keywords_historyData.map((keywordData) => keywordData.keywords);
        const resultPageOptions = {
            title: resTitle,
            songData,
            refetchURLPath,
            baseURLPath,
            editURLPath,
            lyrics,
            keywords_history,
            isBookmark: songData.is_bookmarked,
            isLightTheme: theme === "light",
        };
        res.render("pages/result", resultPageOptions);
    }
    catch (err) {
        console.log("err: ", err);
        // res.status(500).json({ message: "something wrong" });
        res.status(500).render("pages/error", viewPage.error500PageOptions);
    }
};
// type is 'edit' or 'add'
export const editForm = async (req, res, type) => {
    const { songID } = req.params;
    // getSongIDbyLyricsUrl("https://genius.com/Green-day-sassafras-roots-lyrics");
    let baseURLPath;
    if (type === "add") {
        baseURLPath = "/add";
    }
    else {
        baseURLPath = `/edit/${songID}`;
    }
    const songData = getSongDataByID(songID);
    let lyrics = "";
    if (songData != null) {
        lyrics = getLyricsCache(songData.lyricsUrl) ?? "";
    }
    const queryObj = req.query;
    const { theme } = queryObj;
    const deleteURLPath = `/delete/${songID}?theme=${theme}`;
    const playListRecords = getPlaylistsBySongID(songID);
    const playlistNames = playListRecords.map((ele) => ele.name);
    const totalPlaylistRecords = getAllPlaylistNames();
    const totalPlaylistRecordNames = totalPlaylistRecords.map((ele) => ele.name);
    // const songRecords = getSongRecordsByPlaylistname("mane");
    // const currentPlaylists = ["barren songs", "rock"];
    // const remainingPlaylists = ["pop", "weeknd"];
    const currentPlaylists = playlistNames;
    const remainingPlaylists = totalPlaylistRecordNames.filter((ele) => !currentPlaylists.includes(ele));
    const resultPageOptions = {
        baseURLPath,
        songData,
        lyrics,
        songID,
        theme,
        deleteURLPath,
        currentPlaylists,
        remainingPlaylists,
        isLightTheme: theme === "light",
    };
    if (type === "add") {
        res.render("pages/add", resultPageOptions);
    }
    else {
        res.render("pages/edit", resultPageOptions);
    }
};
//# sourceMappingURL=view.js.map