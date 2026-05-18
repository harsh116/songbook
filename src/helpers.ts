import { HTMLElement, parse } from "node-html-parser";
import fs from "fs";
import type { MoreSongData, SongData } from "./types/index.js";
import { consoleLogFilepath, lrcBaseUrl } from "./constants.js";

export async function fetchMoreSongData(
  keyword: string
): Promise<MoreSongData | null> {
  try {
    const searchURLEncode = encodeURIComponent(keyword);
    const res: Response = await fetch(
      `${lrcBaseUrl}/api/search?q=${searchURLEncode}`
    );

    const data = await res.json();
    const moreSongData = data?.[0] ?? null;

    return { album_name: moreSongData?.albumName ?? "" };
  } catch (err) {
    console.log("err: ", err);
    return null;
  }
}

export async function fetchLyricsFromLink(url: string): Promise<string | null> {
  const lyricContainerSelector = 'div[data-lyrics-container="true"]';
  const res: Response = await fetch(url);
  const htmlString: string = await res.text();

  const root: HTMLElement = parse(htmlString);

  // let song: string = "";
  // let artist: string = "";

  // const title = root.querySelector("title")?.textContent ?? null;

  // if (title) {
  //   artist = /(.+) – /.exec(title)?.[1] ?? "";
  //   song = / – (.+) Lyrics /.exec(title)?.[1] ?? "";
  // }

  const arr: HTMLElement[] = root.querySelectorAll(lyricContainerSelector);

  if (!arr || arr.length === 0) {
    return null;
  }

  let str: string = "";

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

export async function fetchURLFromKeywords(
  keyword: string
): Promise<SongData | null> {
  const encoded_keyword: string = encodeURIComponent(keyword);
  // const fetchurl='https://genius.com/api/search/multi?per_page=5&q=Faith --Weeknd'
  const fetchurl: string = `https://genius.com/api/search/multi?per_page=5&q=${encoded_keyword}`;

  try {
    // const res=	await fetch(fetchurl, proxyOptions)
    const res: Response = await fetch(fetchurl);
    const data = await res.json();

    // console.log("data: ", data);
    //
    const date = new Date();
    fs.appendFileSync(
      consoleLogFilepath,
      date.toLocaleString() + "\n" + JSON.stringify(data) + "\n\n"
    );

    // fs.writeFileSync('results.html',data)
    const url: string =
      data?.response?.sections?.[1]?.hits?.[0]?.result?.url ?? "";
    const songname: string =
      data?.response?.sections?.[1]?.hits?.[0]?.result?.title ?? "";
    const artist: string =
      data?.response?.sections?.[1]?.hits?.[0]?.result?.artist_names ?? "";
    const release_date =
      data?.response?.sections?.[1]?.hits?.[0]?.result
        ?.release_date_for_display ?? "";
    const album_art_image =
      data?.response?.sections?.[1]?.hits?.[0]?.result
        ?.header_image_thumbnail_url ?? "";

    console.log("url: ", url);

    return { lyricsUrl: url, songname, artist, release_date, album_art_image };
  } catch (err) {
    console.log("err: ", err);
    return null;
  }
}
