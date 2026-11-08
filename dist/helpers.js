import https from "https"; // Use 'http' for non-HTTPS links
import { HTMLElement, parse } from "node-html-parser";
import fs from "fs";
import { albumArtDirectoryPath, albumArtrelativeDirectoryPath, consoleLogFilepath, lrcBaseUrl, lyricsDirectoryPath, } from "./constants.js";
export function generateRandomString(length) {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}
export function generateBase64OfImage(filePath, isImgSrcAttachable = true) {
    if (!fs.existsSync(filePath)) {
        console.log("download path dont exist");
        return "";
    }
    const base64 = fs.readFileSync(filePath, "base64");
    if (isImgSrcAttachable) {
        return `data:image/png;base64, ${base64}`;
    }
    return base64;
}
export const toArray = (element) => {
    let elementCopy = element;
    if (typeof element === "string") {
        elementCopy = [element];
    }
    return elementCopy;
};
export async function fetchMoreSongData(keyword) {
    try {
        const searchURLEncode = encodeURIComponent(keyword);
        const res = await fetch(`${lrcBaseUrl}/api/search?q=${searchURLEncode}`);
        if (res.headers.get("application/json")) {
            const data = await res.json();
            const moreSongData = data?.[0] ?? null;
            return { album_name: moreSongData?.albumName ?? "", description: "" };
        }
        else {
            throw new Error("some error with getting json");
        }
    }
    catch (err) {
        console.log("err: ", err);
        return null;
    }
}
export async function fetchLyricsFromLink(url) {
    // await fetch("https://genius.com/Linkin-park-papercut-lyrics", {
    //   credentials: "omit",
    //   headers: {
    //     "User-Agent":
    //       "Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0",
    //     Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    //     "Accept-Language": "en-US,en;q=0.9",
    //     "Sec-GPC": "1",
    //     "Upgrade-Insecure-Requests": "1",
    //     "Sec-Fetch-Dest": "document",
    //     "Sec-Fetch-Mode": "navigate",
    //     "Sec-Fetch-Site": "none",
    //     "Sec-Fetch-User": "?1",
    //     Priority: "u=0, i",
    //   },
    //   method: "GET",
    //   mode: "cors",
    // });
    // const options = {
    //   method: "GET",
    //   headers: {
    //     "User-Agent":
    //       "Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0",
    //     Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    //     "Accept-Language": "en-US,en;q=0.9",
    //     "Sec-GPC": "1",
    //     "Upgrade-Insecure-Requests": "1",
    //     "Sec-Fetch-Dest": "document",
    //     "Sec-Fetch-Mode": "navigate",
    //     "Sec-Fetch-Site": "none",
    //     "Sec-Fetch-User": "?1",
    //     Priority: "u=0, i",
    //   },
    // };
    // const options = {
    //   headers: {
    //     accept:
    //       "text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    //     "accept-language": "en-GB,en;q=0.9",
    //     "cache-control": "max-age=0",
    //     priority: "u=0, i",
    //     "sec-ch-ua": '"Not?A_Brand";v="99", "Chromium";v="130"',
    //     "sec-ch-ua-mobile": "?0",
    //     "sec-ch-ua-platform": '"Linux"',
    //     "sec-fetch-dest": "document",
    //     "sec-fetch-mode": "navigate",
    //     "sec-fetch-site": "none",
    //     "sec-fetch-user": "?1",
    //     "sec-gpc": "1",
    //     "upgrade-insecure-requests": "1",
    //     cookie:
    //       "_genius_ab_test_cohort=96; _genius_ab_test_tonefuse_cohort=47; genius_outbrain_rollout_percentage=36; genius_first_impression=1794098536462; ana_session_id=b171b29c-d612-497c-b47e-2cc2e2b075af; cf_clearance=CuzRJmNro9Hw_P-QF9dj5riI83V-gk_GKhzM4Uf5raD4UVSD91F-7NPmqLCGodptw9Kn1Fd0OKI6GxIbLZsTCHC1kt6Ki0V_Z9ozmNhGaPOPJteaam7FTwj5M8Yg4J6L319XtmIK4E7Xxo9ngjkhCMIdIiGQd-ZmnuAX4jfOUqobMFGRGiuBIiLUnhzCHy-rVzxYeX_4qjZgtKKpnVWZi9kMpLEc0wCHtxucrq0SCc2Hxue8SaU_FWlBFuNSA59Iju9HPLxgRLwARUus8CAUcVnVYuKo7zLqvVQWCqNoCLvlfrf4KhceAgVs7YZGzaJ9I_ZKCB3YYRxJYIYbZb-UXIteAQSElLZzS_GA72YwR1rJIvkcnMLJqzn_bt96WdGAQtQlYY-NAhSgcXqg3oTBzL17xQ5fbdAMx31kFEgWpx9rVKntpwPCWuYHE9ug8y4cVEDoKq9Y_6aKKTiWz3mO; __cf_bm=yjEK05YZ08cVO1JqlapvgZ.seFrAJi78r2ak1uL3Kco-1794098538.4087408-1.0.1.1-igNqfYN.ElQP6oPs73KCX2Q_GJltOM_6aO9vX2hGyEFCLxhp5bDKrVkBIfKWS268Spff97lkwdAtCkSMFfR8Fb9tld_vlOsMtJgbP37v52D2ea0qowT_0gqOQPUFan43; _ab_tests_identifier=11f0b5f7-15a3-4c47-adf1-14ef65fc5707",
    //   },
    //   body: null,
    //   method: "GET",
    // };
    const options = {
        method: "get",
        headers: { Accept: "*/*", "User-Agent": "Flashpost" },
    };
    const lyricContainerSelector = 'div[data-lyrics-container="true"]';
    const res = await fetch(url, options);
    // console.log("res: ", res);
    const htmlString = await res.text();
    // console.log("htmlstring: ", htmlString);
    fs.writeFileSync("logs/output.html", htmlString, { encoding: "utf-8" });
    const root = parse(htmlString);
    // let song: string = "";
    // let artist: string = "";
    // const title = root.querySelector("title")?.textContent ?? null;
    // if (title) {
    //   artist = /(.+) – /.exec(title)?.[1] ?? "";
    //   song = / – (.+) Lyrics /.exec(title)?.[1] ?? "";
    // }
    const arr = root.querySelectorAll(lyricContainerSelector);
    if (!arr || arr.length === 0) {
        return null;
    }
    let str = "";
    for (let element of arr) {
        // if there there is nested element and if its headers section containing other info then remove it
        if (element.children[0]?.classNames.includes("LyricsHeader")) {
            element.removeChild(element.children[0]);
        }
        // statements
        str += element.textContent;
        str += "\n";
    }
    return str;
    // return { lyrics: str, songname: song, artist };
}
export async function fetchURLFromKeywords(keyword) {
    const encoded_keyword = encodeURIComponent(keyword);
    // const fetchurl='https://genius.com/api/search/multi?per_page=5&q=Faith --Weeknd'
    const fetchurl = `https://genius.com/api/search/multi?per_page=5&q=${encoded_keyword}`;
    try {
        // const res=	await fetch(fetchurl, proxyOptions)
        const options = {
            method: "get",
            headers: { Accept: "*/*", "User-Agent": "Flashpost" },
        };
        const res = await fetch(fetchurl, options);
        if (res.headers.get("Content-Type") != "application/json") {
            console.log("html");
        }
        const data = await res.json();
        // console.log("data: ", data);
        //
        const date = new Date();
        fs.appendFileSync(consoleLogFilepath, date.toLocaleString() + "\n" + JSON.stringify(data) + "\n\n");
        // fs.writeFileSync('results.html',data)
        const url = data?.response?.sections?.[1]?.hits?.[0]?.result?.url ?? "";
        const songname = data?.response?.sections?.[1]?.hits?.[0]?.result?.title ?? "";
        const artist = data?.response?.sections?.[1]?.hits?.[0]?.result?.artist_names ?? "";
        const release_date = data?.response?.sections?.[1]?.hits?.[0]?.result
            ?.release_date_for_display ?? "";
        const album_art_image = data?.response?.sections?.[1]?.hits?.[0]?.result
            ?.header_image_thumbnail_url ?? "";
        console.log("url: ", url);
        return {
            lyricsUrl: url,
            songname,
            artist,
            release_date,
            album_art_image,
            is_bookmarked: false,
        };
    }
    catch (err) {
        console.log("err: ", err);
        return null;
    }
}
export async function downloadAlbumArt(link) {
    // const destinationPath = "./downloaded-file.txt"; // Replace with desired local path and filename
    const randomString = generateRandomString(10);
    const destinationPath = `${albumArtDirectoryPath}/${randomString}`;
    const destinationRelativePath = `${albumArtrelativeDirectoryPath}/${randomString}`;
    const file = fs.createWriteStream(destinationPath);
    return new Promise((res, rej) => {
        https
            .get(link, (response) => {
            // Check if the request was successful (status code 200)
            if (response.statusCode !== 200) {
                console.error(`Download failed, status code: ${response.statusCode}`);
                file.close(); // Close the write stream
                fs.unlink(destinationPath, () => { }); // Delete the partial file
                rej("download failed");
            }
            // Pipe the response stream to the file stream
            response.pipe(file);
            // Event listener for when the download is complete
            file.on("finish", () => {
                file.close();
                console.log("Download Completed!");
                res(destinationRelativePath);
            });
        })
            .on("error", (err) => {
            // Handle network errors
            fs.unlink(destinationPath, () => { }); // Delete the partial file on error
            console.error("Error during download:", err.message);
            rej("some other error");
        });
    });
}
//# sourceMappingURL=helpers.js.map