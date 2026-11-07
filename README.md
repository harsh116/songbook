# SongBook

This tool let users create collection of songs through keywords without using any javascript in client side. Song details, lyrics will be fetched and can be later edited to add more details or changed the fetched content too. User can add their own too if song is too niche to be found.
Technologies mentioned here seems outdated but this is not some flashy modern edge tool. This is for people who want their own minimalist song book without having to maintain their servers, It is not a replacement of user contributed platforms like genius.

Demo
<video src="http://res.cloudinary.com/dpc5bh5vi/video/upload/v1788896462/ngoxqkusiz3dbccwmxgg.mp4" controls>

### Technologies Used

- Typescript (for type safety)
- Nodejs (runtime environment )
- EJS (for generating view at server side)
- Sqlite (for storing data)
- TailwindCSS (for consistency and speeding up the development)

### Features

- Seaching via keyword: It will show the details of the song that is closest to the keyword
- History: Thats how collection is made.
- Bookmarks: A way to bookmark specific songs.
- Toggable Theme: Default is dark theme but can be switched to light theme
- Refetch: Sometimes song details might not be correct or improperly fetched or data corrupted or edited with wrong data by mistake. This allows too fix it. Wont work on user added custom songs
- Editing and add custom song: Ability to edit specific one or add custom one

### Features planned to be added later

- Playlist/Collection: Bookmark alone wont be enough. User might want to add custom collection based on genre, artist,etc.
- Linking song from file system so it directly plays in the browser too
- Peer to peer syncing: It would be helpful in database of different devices can be merged too connected to private network

### How it works

It fetches the song by the keyword from genius.com by selecting the 1st result url of it and then scraps lyrics from the page. It saves results to sqlite database to avoid fetching same keyword multiple times. There are 3 tables ie keyword, songdata and lyricsUrl. keyword is mapped to songid and songid is primary key of songdata table and it contains rest of details of song including lyrics url. lyrics url is mapped to lyrics of song in lyricsUrl table. So we get songdata from keyword and lyrics from lyrics url too so no need to refetch again. Album art is downloaded from the url and stored in its folder and its path is added in the table

As for the client side, it uses forms and queries to avoid using javascript. Uses queries to pass states like theme or send to server if no input data is there. Buttons like edit, toggle theme and bookmark uses queries too which is sent as they are under anchor tags. Album art path is known so it is converted to base64 and displayed directly

### How to use

As it serves web page means it can be used in any platform which have browser especially frontend. This tool is meant to be used as fullstack but its backend can be installed on separate device too since for mobile devices it can be hassle to setup via termux in android and for iOS thats not even option.

- Clone this repository and then `cd songbook`
- Install dependencies and start the server.

  ```sh
  npm i --omit-dev
  npm run start
  ```

  for custom port and data root

  ```sh
  DATA_ROOT="~/lyricbase-data" PORT=8555 npm run start
  ```

If development mode is needed then dont use `--omit-dev`. For simply running dev dependencies wont be needed.
