import Database from "better-sqlite3";
import fs from "fs";
import { databaseDirectoryPath, syncFolderPath } from "../constants.js";
import {
  changelogDbFilenamePrefix,
  device,
  synclogDbFilename,
} from "./constants.js";
import { generateRandomString } from "../helpers.js";

const deviceIDFilePath = `${syncFolderPath}/deviceID.txt`;

if (!fs.existsSync(deviceIDFilePath)) {
  device.id = generateRandomString(10);
  fs.writeFileSync(deviceIDFilePath, device.id);
} else {
  device.id = fs.readFileSync(deviceIDFilePath, { encoding: "utf-8" });
}

const changeLogDb: import("better-sqlite3").Database = new Database(
  `${syncFolderPath}/${changelogDbFilenamePrefix}-${device.id}.db`
);
const syncLogDb: import("better-sqlite3").Database = new Database(
  `${databaseDirectoryPath}/${synclogDbFilename}`
);

const createTableChangelogdb = () => {
  const createQuery = `create table if not exists changelog (
        timestamp INTEGER DEFAULT (strftime('%s', 'now')) not null,
        id   text unique not null,
        value  text,
        table_name text not null
    )`;

  changeLogDb.exec(createQuery);
};

const createTableSynclogdb = () => {
  const createQuery = `create table if not exists synclog (
        timestamp INTEGER DEFAULT (strftime('%s', 'now')) not null,
        deviceID   text unique not null
    )`;

  syncLogDb.exec(createQuery);
};

createTableChangelogdb();
createTableSynclogdb();

function shutdown() {
  console.log("Closing database connection...");

  changeLogDb.close();
  syncLogDb.close();

  process.exit(0);
}

// Listen for termination signals
process.on("SIGINT", shutdown); // Standard Ctrl+C
process.on("SIGTERM", shutdown);

export { changeLogDb, syncLogDb };
