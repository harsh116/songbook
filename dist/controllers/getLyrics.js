import { handleLyrics, handleURL } from "./helpers.js";
export const getLyrics = async (req, res) => {
    console.log("getLyrics");
    const queryObj = req.query;
    const { keyword } = queryObj;
    try {
        if (!keyword) {
            res.status(400).json({ message: "no keyword" });
            return;
        }
        const songData = await handleURL(keyword);
        // const album_name = moreSongData?.album_name ?? "";
        console.log("songData: ", songData);
        if (!songData) {
            res.status(404).json({ message: "cant get lyrics url" });
            return;
        }
        // if (!songData) {
        //   throw new Error("cant get lyrics url");
        // }
        const lyrics = await handleLyrics(songData.lyricsUrl, songData);
        // if (lyrics === null) {
        //   throw new Error("cant get lyrics");
        // }
        if (!lyrics) {
            res.status(404).json({ message: "cant get lyrics" });
            return;
        }
        // const encoded_keyword= encodeURIC
        // fs.writeFileSync(`parsedLyrics_${keyword}.txt`,lyrics)
        const responseData = { ...songData, lyrics };
        // res.json({ lyrics });
        // res.json(lyrics);
        res.json(responseData);
    }
    catch (err) {
        console.log("err: ", err);
        res.status(500).json({ message: "something wrong" });
    }
    finally {
    }
};
//# sourceMappingURL=getLyrics.js.map