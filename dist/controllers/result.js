import { handleLyrics, handleURL } from "./helpers.js";
import { error400PageOptions, error404PageOptions, error500PageOptions, } from "./constants.js";
import { downloadAlbumArt, generateBase64OfImage } from "../helpers.js";
export const result = async (req, res) => {
    const queryObj = req.query;
    const { keyword, refetch } = queryObj;
    // console.log("refetch: ", refetch);
    try {
        if (!keyword) {
            // res.status(400).json({ message: "no keyword" });
            res.status(400).render("pages/error", error400PageOptions);
            return;
        }
        const refetchmode = refetch === "true" ? true : false;
        const songData = await handleURL(keyword, refetchmode);
        const resTitle = `${songData?.songname ?? "Untitled"} - ${songData?.artist ?? "Untitled"} Lyrics`;
        // const album_name = moreSongData?.album_name ?? "";
        console.log("songData: ", songData);
        if (!songData) {
            // res.status(404).json({ message: "cant get lyrics url" });
            res.status(404).render("pages/error", error404PageOptions);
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
            res.status(404).render("pages/error", error404PageOptions);
            return;
        }
        // const encoded_keyword= encodeURIC
        // fs.writeFileSync(`parsedLyrics_${keyword}.txt`,lyrics)
        // const responseData = { ...songData, lyrics };
        songData.album_art_image = generateBase64OfImage(songData.album_art_image);
        const refetchURLPath = `/result?keyword=${encodeURIComponent(keyword)}&refetch=true`;
        const resultPageOptions = {
            title: resTitle,
            songData,
            refetchURLPath,
            lyrics,
        };
        res.render("pages/result", resultPageOptions);
    }
    catch (err) {
        console.log("err: ", err);
        // res.status(500).json({ message: "something wrong" });
        res.status(500).render("pages/error", error500PageOptions);
    }
    finally {
    }
    // res.render("pages/result");
};
//# sourceMappingURL=result.js.map