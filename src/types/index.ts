export interface ReqQuery {
  keyword?: string;
  refetch?: string;
  theme?: string;
}

export interface SongData {
  songname: string;
  lyricsUrl: string;
  artist: string;
  release_date: string;
  album_art_image: string;
}

export interface MoreSongData {
  album_name: string;
}

export interface KeywordTableData {
  keyword: string;
  song_id: string;
}

export interface SongDataTableData {
  songname: string;
  lyrics_url: string;
  artist_name: string;
  release_date: string;
  album_name: string;
  album_art_image: string;
  album_art_image_link: string;
}

export interface LyricsUrlTableData {
  lyrics_url: string;
  lyrics: string;
}

export interface ErrorPageObject {
  title: string;
  errorHttpCode: string;
  errorHeading: string;
  errorMessage: string;
}

// database
// export interface tableEnum {
//   tablename: string;
//   columns: Object;
// }
