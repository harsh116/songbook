import fs from "fs";
import { downloadAlbumArt, fetchLyricsFromLink, fetchMoreSongData, fetchURLFromKeywords, } from "../helpers.js";
import { getLyricsCache, getSongDataCache, setLyricsCache, setSongDataCache, } from "../database/cache.js";
import { lyricsDirectoryPath } from "../constants.js";
export const handleURL = async (keyword, refetchmode = false) => {
    const songData = getSongDataCache(keyword);
    let album_art_image_filelPath = "";
    if (songData === null || refetchmode) {
        const songData_from_fetch = await fetchURLFromKeywords(keyword);
        const moreSongData = await fetchMoreSongData(keyword);
        const finalSongData = {
            ...songData_from_fetch,
            ...moreSongData,
        };
        if (songData_from_fetch !== null) {
            const { songname, album_art_image, artist, lyricsUrl, release_date } = songData_from_fetch;
            try {
                album_art_image_filelPath = await downloadAlbumArt(album_art_image);
            }
            catch (err) {
                console.log("err: ", err);
                album_art_image_filelPath = "";
            }
            const recordData = {
                songname,
                album_art_image_link: album_art_image,
                artist_name: artist,
                album_name: moreSongData?.album_name ?? "",
                // keyword,
                lyrics_url: lyricsUrl,
                release_date,
                description: "",
                album_art_image: album_art_image_filelPath,
            };
            if (songData_from_fetch.lyricsUrl?.length > 0) {
                setSongDataCache(keyword, recordData, refetchmode);
            }
        }
        // returned songdata need local file path link and not need remote one
        finalSongData.album_art_image = album_art_image_filelPath;
        return finalSongData;
    }
    return songData;
};
export const handleLyrics = async (url, songData, refetchmode = false) => {
    const lyrics = getLyricsCache(url);
    if (lyrics === null || refetchmode) {
        const lyrics_from_fetch = await fetchLyricsFromLink(url);
        console.log("lyrics fetched: ", lyrics_from_fetch?.substring(0, 10));
        if (lyrics_from_fetch !== null) {
            setLyricsCache(url, lyrics_from_fetch, refetchmode);
            fs.writeFileSync(`${lyricsDirectoryPath}/${songData.songname} - ${songData.artist}.txt`, lyrics_from_fetch);
        }
        return lyrics_from_fetch;
    }
    return lyrics;
};
fetch("https://genius.com/Pink-floyd-comfortably-numb-lyrics", {
    "headers": {
        "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
        "accept-language": "en-GB,en;q=0.9",
        "cache-control": "max-age=0",
        "priority": "u=0, i",
        "sec-ch-ua": "\"Not?A_Brand\";v=\"99\", \"Chromium\";v=\"130\"",
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": "\"Linux\"",
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "none",
        "sec-fetch-user": "?1",
        "sec-gpc": "1",
        "upgrade-insecure-requests": "1",
        "cookie": "_genius_ab_test_cohort=96; _genius_ab_test_tonefuse_cohort=47; genius_outbrain_rollout_percentage=36; genius_first_impression=1794098536462; ana_session_id=b171b29c-d612-497c-b47e-2cc2e2b075af; cf_clearance=CuzRJmNro9Hw_P-QF9dj5riI83V-gk_GKhzM4Uf5raD4UVSD91F-7NPmqLCGodptw9Kn1Fd0OKI6GxIbLZsTCHC1kt6Ki0V_Z9ozmNhGaPOPJteaam7FTwj5M8Yg4J6L319XtmIK4E7Xxo9ngjkhCMIdIiGQd-ZmnuAX4jfOUqobMFGRGiuBIiLUnhzCHy-rVzxYeX_4qjZgtKKpnVWZi9kMpLEc0wCHtxucrq0SCc2Hxue8SaU_FWlBFuNSA59Iju9HPLxgRLwARUus8CAUcVnVYuKo7zLqvVQWCqNoCLvlfrf4KhceAgVs7YZGzaJ9I_ZKCB3YYRxJYIYbZb-UXIteAQSElLZzS_GA72YwR1rJIvkcnMLJqzn_bt96WdGAQtQlYY-NAhSgcXqg3oTBzL17xQ5fbdAMx31kFEgWpx9rVKntpwPCWuYHE9ug8y4cVEDoKq9Y_6aKKTiWz3mO; __cf_bm=yjEK05YZ08cVO1JqlapvgZ.seFrAJi78r2ak1uL3Kco-1794098538.4087408-1.0.1.1-igNqfYN.ElQP6oPs73KCX2Q_GJltOM_6aO9vX2hGyEFCLxhp5bDKrVkBIfKWS268Spff97lkwdAtCkSMFfR8Fb9tld_vlOsMtJgbP37v52D2ea0qowT_0gqOQPUFan43; _ab_tests_identifier=11f0b5f7-15a3-4c47-adf1-14ef65fc5707"
    },
    "referrerPolicy": "strict-origin-when-cross-origin",
    "body": null,
    "method": "GET"
});
//# sourceMappingURL=helpers.js.map