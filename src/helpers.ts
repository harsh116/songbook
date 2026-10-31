import https from "https"; // Use 'http' for non-HTTPS links
import { HTMLElement, parse } from "node-html-parser";
import fs from "fs";

import type { MoreSongData, SongData } from "./types/index.js";
import {
  albumArtDirectoryPath,
  consoleLogFilepath,
  lrcBaseUrl,
  lyricsDirectoryPath,
} from "./constants.js";

export function generateRandomString(length: number) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

export function generateBase64OfImage(
  filePath: string,
  isImgSrcAttachable = true
): string {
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

export const toArray = (element: string | string[]) => {
  let elementCopy = element;
  if (typeof element === "string") {
    elementCopy = [element];
  }

  return elementCopy as string[];
};

export async function fetchMoreSongData(
  keyword: string
): Promise<MoreSongData | null> {
  try {
    const searchURLEncode = encodeURIComponent(keyword);
    const res: Response = await fetch(
      `${lrcBaseUrl}/api/search?q=${searchURLEncode}`
    );

    if (res.headers.get("application/json")) {
      const data = await res.json();
      const moreSongData = data?.[0] ?? null;
      return { album_name: moreSongData?.albumName ?? "", description: "" };
    } else {
      throw new Error("some error with getting json");
    }
  } catch (err) {
    console.log("err: ", err);
    return null;
  }
}

export async function fetchLyricsFromLink(url: string): Promise<string | null> {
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

  const options = {
    method: "GET",

    headers: {
      "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      "Sec-GPC": "1",
      "Upgrade-Insecure-Requests": "1",
      "Sec-Fetch-Dest": "document",
      "Sec-Fetch-Mode": "navigate",
      "Sec-Fetch-Site": "none",
      "Sec-Fetch-User": "?1",
      Priority: "u=0, i",
    },
  };

  const lyricContainerSelector = 'div[data-lyrics-container="true"]';
  const res: Response = await fetch(url, options);

  // console.log("res: ", res);

  const htmlString: string = await res.text();

  // console.log("htmlstring: ", htmlString);

  fs.writeFileSync("logs/output.html", htmlString, { encoding: "utf-8" });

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

    return {
      lyricsUrl: url,
      songname,
      artist,
      release_date,
      album_art_image,
      is_bookmarked: false,
    };
  } catch (err) {
    console.log("err: ", err);
    return null;
  }
}

export async function downloadAlbumArt(link: string): Promise<string> {
  // const destinationPath = "./downloaded-file.txt"; // Replace with desired local path and filename
  const destinationPath = `${albumArtDirectoryPath}/${generateRandomString(
    10
  )}`;

  const file = fs.createWriteStream(destinationPath);

  return new Promise((res, rej) => {
    https
      .get(link, (response: any) => {
        // Check if the request was successful (status code 200)
        if (response.statusCode !== 200) {
          console.error(`Download failed, status code: ${response.statusCode}`);
          file.close(); // Close the write stream
          fs.unlink(destinationPath, () => {}); // Delete the partial file
          rej("download failed");
        }

        // Pipe the response stream to the file stream
        response.pipe(file);

        // Event listener for when the download is complete
        file.on("finish", () => {
          file.close();
          console.log("Download Completed!");
          res(destinationPath);
        });
      })
      .on("error", (err: any) => {
        // Handle network errors
        fs.unlink(destinationPath, () => {}); // Delete the partial file on error
        console.error("Error during download:", err.message);
        rej("some other error");
      });
  });
}
