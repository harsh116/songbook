import { changelogEnums } from "./constants.js";
import { changeLogDb } from "./db.js";
const upsertChangelog = ({ id, value, table_name, }) => {
    const upsertQuery = `insert into ${changelogEnums.tablename} (${changelogEnums.columns.id},${changelogEnums.columns.value},${changelogEnums.columns.table_name}) 
        values(?,?,?) 
        on conflict (${changelogEnums.columns.id})
        do update set ${changelogEnums.columns.timestamp}=unixepoch(), ${changelogEnums.columns.value}=? 
    `;
    changeLogDb.prepare(upsertQuery).run(id, value, table_name, value);
};
export const upsertChangelogMain = (tableEnum, affectedRow, isDelete = false) => {
    if (!affectedRow) {
        return;
    }
    const rowValuesArray = Object.values(affectedRow);
    const rowKeysArray = Object.values(tableEnum.primaryKey).map((ele) => affectedRow[ele]);
    const id = rowKeysArray.length > 1 ? JSON.stringify(rowKeysArray) : rowKeysArray[0];
    const value = isDelete ? null : JSON.stringify(rowValuesArray);
    const table_name = tableEnum.tablename;
    upsertChangelog({ id, value, table_name });
};
//# sourceMappingURL=function.js.map