import path from "path";
import { songDataTableEnums } from "../database/constants.js";
import { db } from "../database/db.js";
import { albumArtDirectoryPath, albumArtrelativeDirectoryPath, customAlbumArtDirectoryPath, customAlbumArtRelativeDirectoryPath, } from "../constants.js";
// to change directory path in database when foldername or location is changed
function migrateAlbumArt() {
    const selectQuery = `select ${songDataTableEnums.columns.album_art_image} from ${songDataTableEnums.tablename}`;
    const albumArtImageRows = db.prepare(selectQuery).all();
    for (let row of albumArtImageRows) {
        const album_art_image = row[songDataTableEnums.columns.album_art_image];
        // console.log("album_art_image: ", album_art_image);
        if (album_art_image) {
            const albumID = path.basename(album_art_image);
            let newPath = album_art_image;
            const parentDirectory = path.basename(path.dirname(album_art_image));
            console.log("parentDirectory: ", parentDirectory);
            if (parentDirectory == "custom-album-art") {
                newPath = `${customAlbumArtRelativeDirectoryPath}/${albumID}`;
            }
            else {
                newPath = `${albumArtrelativeDirectoryPath}/${albumID}`;
            }
            //   console.log("newPath: ", newPath);
            const updateQuery = `update ${songDataTableEnums.tablename} set ${songDataTableEnums.columns.album_art_image}=? where ${songDataTableEnums.columns.album_art_image}=?`;
            console.log("updateQuery: ", updateQuery);
            db.prepare(updateQuery).run(newPath, album_art_image);
        }
    }
}
migrateAlbumArt();
//# sourceMappingURL=migrate.js.map