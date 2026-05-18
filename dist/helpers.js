import { HTMLElement, parse } from "node-html-parser";
import fs from "fs";
import { consoleLogFilepath, lrcBaseUrl } from "./constants.js";
export async function fetchMoreSongData(keyword) {
    try {
        const searchURLEncode = encodeURIComponent(keyword);
        const res = await fetch(`${lrcBaseUrl}/api/search?q=${searchURLEncode}`);
        const data = await res.json();
        const moreSongData = data?.[0] ?? null;
        return { album_name: moreSongData?.albumName ?? "" };
    }
    catch (err) {
        console.log("err: ", err);
        return null;
    }
}
export async function fetchLyricsFromLink(url) {
    const lyricContainerSelector = 'div[data-lyrics-container="true"]';
    const res = await fetch(url);
    const htmlString = await res.text();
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
        const res = await fetch(fetchurl);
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
        return { lyricsUrl: url, songname, artist, release_date, album_art_image };
    }
    catch (err) {
        console.log("err: ", err);
        return null;
    }
}
//# sourceMappingURL=helpers.js.map