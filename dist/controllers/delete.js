import { deleteKeywordsTableRecordBySongID, deleteLyricsTableRecordByLyricsUrl, deletePlaylist_songsRecordBySongID, deleteSongDataTableRecordBySongID, getSongDataByID, getSongTableDataByID, updateLyricUrlRecord, updateSongdataRecord, } from "../database/helpers.js";
import { viewPage } from "./constants.js";
const deleteSongDataByID = (songID, lyricsUrl) => {
    try {
        deleteKeywordsTableRecordBySongID(songID);
        deletePlaylist_songsRecordBySongID(songID);
        deleteSongDataTableRecordBySongID(songID);
        deleteLyricsTableRecordByLyricsUrl(lyricsUrl);
        console.log("done\n");
    }
    catch (err) {
        console.log("err: ", err);
    }
};
export const deleteSongData = async (req, res) => {
    const { songID } = req.params;
    //   console.log("uploadedFiles: ", uploadedFiles[0]);
    //   const uploadedFile =
    //   console.log("songid: ", songID);
    //   const reqBody: ReqBody = {
    //     title: formData.get("title") as string,
    //     artist: formData.get("artist") as string,
    //     album: formData.get("album") as string,
    //     releaseDate: formData.get("releaseDate") as string,
    //     lyrics: formData.get("lyrics") as string,
    //     description: formData.get("description") as string,
    //   };
    //   console.log("reqbody: ", reqBody);
    // getSongIDbyLyricsUrl("https://genius.com/Green-day-sassafras-roots-lyrics");
    const songTableData = getSongTableDataByID(songID);
    if (songTableData === null) {
        res.status(500).render("pages/error", viewPage.error500PageOptions);
        return;
    }
    console.log(`${songTableData.songname} to be deleted`);
    deleteSongDataByID(songID, songTableData.lyrics_url);
    //   if (songData != null) {
    //     lyrics = getLyricsCache(songData.lyricsUrl) ?? "";
    //   }
    const queryObj = req.query;
    const { theme } = queryObj;
    //   console.log("theme: ", theme);
    res.redirect(`/?theme=${theme}`);
};
//# sourceMappingURL=delete.js.map