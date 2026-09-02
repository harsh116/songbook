import { getSongDataByID, getSongTableDataByID, updateLyricUrlRecord, updateSongdataRecord, } from "../database/helpers.js";
import { viewPage } from "./constants.js";
export const editSongData = async (req, res) => {
    const { songID } = req.params;
    const formData = req.body;
    const uploadedFiles = req.files;
    const uploadedFile = uploadedFiles[0];
    //   console.log("uploadedFiles: ", uploadedFiles[0]);
    //   const uploadedFile =
    //   console.log("formData: ", formData);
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
    updateSongdataRecord({
        songID,
        songname: formData.title,
        artist_name: formData.artist,
        release_date: formData.releaseDate,
        album_name: formData.album,
        lyrics_url: songTableData.lyrics_url,
        album_art_image: uploadedFile
            ? uploadedFile.path
            : songTableData.album_art_image,
        album_art_image_link: songTableData.album_art_image_link,
        currentUnixTimestamp: songTableData.fetch_timestamp,
        defaultBookmarkStatus: songTableData.is_bookmarked,
        description: formData.description,
    });
    updateLyricUrlRecord({
        lyricsUrl: songTableData.lyrics_url,
        lyrics: formData.lyrics,
    });
    //   if (songData != null) {
    //     lyrics = getLyricsCache(songData.lyricsUrl) ?? "";
    //   }
    const queryObj = req.query;
    const { theme } = queryObj;
    res.redirect(`/view/${songID}?theme=${theme}`);
};
//# sourceMappingURL=edit.js.map