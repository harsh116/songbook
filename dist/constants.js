import { fileURLToPath } from "url";
import { dirname } from "path";
// Get the current file path
const __filename = fileURLToPath(import.meta.url);
// Get the directory name from that file path
export const __dirname = dirname(__filename);
export const lrcBaseUrl = "https://lrclib.net";
const dataBaseRootPath = process.env.DATA_ROOT || ".";
export const databaseDirectoryPath = `${dataBaseRootPath}/database`;
export const syncFolderPath = `${databaseDirectoryPath}/sync`;
export const consoleLogFilepath = "logs/console_logs.txt";
export const databaseFilepath = `${databaseDirectoryPath}/songs.db`;
export const lyricsDirectoryPath = `${syncFolderPath}/lyrics`;
export const albumArtDirectoryPath = `${syncFolderPath}/album-art`;
export const customAlbumArtDirectoryPath = `${syncFolderPath}/custom-album-art`;
export const defaultAlbumCoverPath = `${customAlbumArtDirectoryPath}/image icon.png`;
export const albumArtrelativeDirectoryPath = `album-art`;
export const customAlbumArtRelativeDirectoryPath = `custom-album-art`;
export const defaultAlbumCoverRelativePath = `${customAlbumArtRelativeDirectoryPath}/image icon.png`;
//# sourceMappingURL=constants.js.map