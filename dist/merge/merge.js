import Database from "better-sqlite3";
import fs from "fs";
import { syncFolderPath } from "../constants.js";
import { changelogDbFilenamePrefix, changelogEnums, device, tablenameToEnumMap, } from "./constants.js";
import { changeLogDb, syncLogDb } from "./db.js";
import { db } from "../database/db.js";
const checkMultiplePrimaeyKeysOrNot = (str) => {
    // in case of multiple primary keys it will be json so checking if is json array or json object : [...] or {...}
    if (str.length > 1 &&
        ((str[0] === "{" && str[str.length - 1] === "}") ||
            (str[0] === "[" && str[str.length - 1] === "]"))) {
        return true;
    }
    return false;
};
const upsertQueryGenerator = (tableEnum, conflictKeys = []) => {
    const columnArray = Object.values(tableEnum.columns);
    const noOfColumns = columnArray.length;
    const valuesArray = new Array(noOfColumns).fill("?");
    const conflictKeysStr = conflictKeys.join(",");
    // only those columns will be updated which is not under primary key
    // const updateColumns= columnArray.filter(col=> !tableEnum.primaryKey.includes(col) )
    const updateArray = columnArray.map((col) => `${col}=?`);
    const updateArrayStr = updateArray.join(",");
    let str = `insert into ${tableEnum.tablename} (${columnArray.join(",")}) 
    values(${valuesArray.join(",")}) 
    on conflict(${conflictKeysStr})
    do update set ${updateArrayStr}
    `;
    return str;
};
const mergechangelog = (fromDeviceID) => {
    const fromChangeLogDB = new Database(`${syncFolderPath}/${changelogDbFilenamePrefix}-${fromDeviceID}.db`);
    const toChangeLogDB = changeLogDb;
    const selectQuery = `select * from changelog  order by timestamp`;
    const fromRows = fromChangeLogDB.prepare(selectQuery).all();
    for (let fromRow of fromRows) {
        try {
            // query for merging changelog tables and in case of conflict only update if record of newer timestamp is incoming
            const upsertQuery = `insert into changelog (timestamp,id,value,table_name)  values(?,?,?,?)
            on conflict(id)
            do update set timestamp=?, value=? where timestamp<? 
            `;
            const { timestamp, id, value, table_name } = fromRow;
            toChangeLogDB
                .prepare(upsertQuery)
                .run(timestamp, id, value, table_name, timestamp, value, timestamp);
        }
        catch (err) {
            console.log("this row didnt got merged: ", err);
        }
    }
    fromChangeLogDB.close();
};
const getMaxTimeStampFromChangelog = () => {
    const maxTimestampSelectQuery = `select max(timestamp) as maxtimestamp from changelog`;
    const maxTimestampRecord = changeLogDb
        .prepare(maxTimestampSelectQuery)
        .get();
    const maxTimestamp = maxTimestampRecord.maxtimestamp;
    // console.log('maxTimestamp: ',maxTimestamp)
    return maxTimestamp;
};
const recordMergeTimestamps = (device_id, lastUpdateTimestamp) => {
    // console.log('deviceid: ',device_id)
    const upsertQuery = ` insert into synclog (deviceID,timestamp)
    values($device_id,$lastUpdateTimestamp)
    on conflict(deviceID)
    do update set timestamp=$lastUpdateTimestamp
    
    `;
    syncLogDb.prepare(upsertQuery).run({ device_id, lastUpdateTimestamp });
};
const finalMerge = () => {
    // console.log(dbFile,changeLogFile)
    const syncSelectQuery = `select timestamp from synclog where deviceID=?`;
    const syncRow = syncLogDb.prepare(syncSelectQuery).get(device.id);
    // console.log('syncRow: ',syncRow)
    const lastUpdateTimestamp = syncRow?.timestamp ?? 0;
    const selectQuery = `select * from changelog where timestamp > ? order by timestamp `;
    const changes = changeLogDb
        .prepare(selectQuery)
        .all(lastUpdateTimestamp);
    console.log("changes: ", changes);
    const upsertChanges = changes.filter((change) => change.value !== null);
    const deleteChanges = changes.filter((change) => change.value === null);
    for (let row of upsertChanges) {
        try {
            const tableEnum = tablenameToEnumMap[row.table_name];
            if (tableEnum === undefined) {
                continue;
            }
            const upsertQuery = upsertQueryGenerator(tableEnum, tableEnum.primaryKey);
            console.log("upsertQuery: ", upsertQuery);
            const values = JSON.parse(row.value);
            db.prepare(upsertQuery).run(...values, ...values);
        }
        catch (err) {
            console.log("this row no action taken place: ", err);
        }
    }
    for (let row of deleteChanges) {
        try {
            const tableEnum = tablenameToEnumMap[row.table_name];
            if (tableEnum === undefined) {
                continue;
            }
            const primaryKeys = checkMultiplePrimaeyKeysOrNot(row.id)
                ? JSON.parse(row.id)
                : [row.id];
            // in format: key1=value1 and key2= value2 and key3=value3
            const whereClauseConditions = tableEnum.primaryKey
                .map((key) => `${key}=?`)
                .join(" and ");
            const deleteQuery = `delete from ${row.table_name} where ${whereClauseConditions}`;
            db.prepare(deleteQuery).run(...primaryKeys);
        }
        catch (err) {
            console.log("this row no action taken place: ", err);
        }
    }
};
const mergeDatabase = () => {
    // console.log(fromChangeLog,toChangeLog)
    // console.log(changelogDbFilename)
    // const fromdata = `${from}/${dataDbFilename}`
    const syncFolderFiles = fs.readdirSync(syncFolderPath);
    const otherDeviceIDs = [];
    const changeLogFilesOtherDevices = syncFolderFiles.filter((file) => {
        const regexp = /^changelog-(.+)\.db$/;
        const isChangelog = regexp.test(file);
        if (isChangelog) {
            const deviceIDExtacted = regexp.exec(file)?.[1];
            if (deviceIDExtacted === undefined) {
                return false;
            }
            // console.log('deviceID: ',deviceID)
            if (device.id != deviceIDExtacted) {
                otherDeviceIDs.push(deviceIDExtacted);
                return true;
            }
        }
        return false;
    });
    console.log("otherDeviceIDs: ", otherDeviceIDs);
    otherDeviceIDs.forEach((otherDeviceID) => {
        mergechangelog(otherDeviceID);
    });
    finalMerge();
    const maxTimestamp = getMaxTimeStampFromChangelog();
    otherDeviceIDs.forEach((otherDeviceID) => {
        recordMergeTimestamps(otherDeviceID, maxTimestamp);
    });
    // finally our own deviceId adding at last
    if (device.id) {
        recordMergeTimestamps(device.id, maxTimestamp);
    }
    else {
        throw new Error("Merge timestamp not recorded due to some error");
    }
};
mergeDatabase();
//# sourceMappingURL=merge.js.map