import { handleLyrics, handleURL } from "./helpers.js";
import { resultPage } from "./constants.js";
import { downloadAlbumArt, generateBase64OfImage } from "../helpers.js";
import { getAllKeywords, getSongID, updateBookmarkStatusofSong, } from "../database/helpers.js";
import path from "path";
import { syncFolderPath } from "../constants.js";
export const result = async (req, res) => {
    const queryObj = req.query;
    const { keyword, refetch, theme, bookmark } = queryObj;
    try {
        if (bookmark && keyword) {
            const newBookmarkStatus = bookmark === "true";
            updateBookmarkStatusofSong(newBookmarkStatus, { keyword });
        }
        if (!keyword) {
            // res.status(400).json({ message: "no keyword" });
            res.status(400).render("pages/error", resultPage.error400PageOptions);
            return;
        }
        const refetchmode = refetch === "true" ? true : false;
        const songData = await handleURL(keyword, refetchmode);
        const resTitle = `${songData?.songname ?? "Untitled"} - ${songData?.artist ?? "Untitled"} Lyrics`;
        // const album_name = moreSongData?.album_name ?? "";
        console.log("songData: ", songData);
        // in case songdata contains empty fields too especially lyricsUrl
        if (!songData || !(songData?.lyricsUrl?.length > 0)) {
            // res.status(404).json({ message: "cant get lyrics url" });
            res.status(404).render("pages/error", resultPage.error404PageOptions);
            return;
        }
        // songData.album_art_image = await downloadAlbumArt(songData.album_art_image);
        // if (!songData) {
        //   throw new Error("cant get lyrics url");
        // }
        const lyrics = await handleLyrics(songData.lyricsUrl, songData, refetchmode);
        // console.log("lyrics handled: ", lyrics?.substring(0, 10));
        // if (lyrics === null) {
        //   throw new Error("cant get lyrics");
        // }
        if (!lyrics) {
            // res.status(404).json({ message: "cant get lyrics" });
            res.status(404).render("pages/error", resultPage.error404PageOptions);
            return;
        }
        // const encoded_keyword= encodeURIC
        // fs.writeFileSync(`parsedLyrics_${keyword}.txt`,lyrics)
        // const responseData = { ...songData, lyrics };
        songData.album_art_image = generateBase64OfImage(path.resolve(syncFolderPath, songData.album_art_image));
        const baseURLPath = `/result?keyword=${encodeURIComponent(keyword)}`;
        const refetchURLPath = `${baseURLPath}&refetch=true&theme=${theme ?? "dark"}`;
        const songID = getSongID({ lyrics_url: songData.lyricsUrl });
        if (!songID) {
            throw new Error("songid couldnt be extracted");
        }
        const editURLPath = `/edit/${songID}?theme=${theme ?? "dark"}`;
        // const editURLPath = `/edit/${"songID"}?theme=${theme ?? "dark"}`;
        const keywords_historyData = getAllKeywords() ?? [];
        const keywords_history = keywords_historyData.map((keywordData) => keywordData.keywords);
        // console.log(keywords_history)
        const resultPageOptions = {
            title: resTitle,
            songData,
            refetchURLPath,
            baseURLPath,
            isBookmark: songData.is_bookmarked,
            lyrics,
            keywords_history,
            editURLPath,
            isLightTheme: theme === "light",
        };
        res.render("pages/result", resultPageOptions);
    }
    catch (err) {
        console.log("err: ", err);
        // res.status(500).json({ message: "something wrong" });
        res.status(500).render("pages/error", resultPage.error500PageOptions);
    }
    finally {
    }
    // res.render("pages/result");
};
//# sourceMappingURL=result.js.map