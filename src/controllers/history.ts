import type { Request, Response } from "express";
import type { ReqQuery, SongDataTableData } from "../types/index.js";
import { getAllSongs } from "../database/helpers.js";
import { generateBase64OfImage } from "../helpers.js";

export const history = (req: Request, res: Response) => {
  const queryObj: ReqQuery = req.query as ReqQuery;

  const { keyword,theme } = queryObj;

  if (!keyword || keyword.length === 0) {
    const songs = getAllSongs({
      isSortByFetchedData: true,
    }) as (SongDataTableData & { id: string; fetch_timestamp: number })[];

    if (songs === null) {
      res.render("pages/error");
      return;
    }

    const historyPageData = songs.map((songData) => {
      
      const songPageTitle = `${songData?.songname ?? "Untitled"} - ${
        songData?.artist_name ?? "Untitled"
      } Lyrics`;

      const artist_image_base64 = generateBase64OfImage(
        songData.album_art_image
      );

      const fetchTimeStamp = songData.fetch_timestamp;
      const date = new Date(fetchTimeStamp);
      const timestampDisplayString = date.toLocaleString("en-GB");

      const description = `Fetched on  ${timestampDisplayString}`;

     

      return {
        ...songData,
        songPageTitle,
        artist_image_base64,
        description,
        songDataViewLink: `/view/${songData.id}`,
       
      };
    });

     const baseURLPath = `/history`

    res.render("pages/history", { historyPageData ,     isLightTheme: theme==='light',  baseURLPath});
  }
};
