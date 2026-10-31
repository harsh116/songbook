export const changelogDbFilenamePrefix = "changelog";
export const synclogDbFilename = "synclog.db";

export const device: { id: string | null } = {
  id: null,
};

export const changelogEnums = {
  tablename: "changelog",
  columns: {
    timestamp: "timestamp",
    id: "id",
    value: "value",
    table_name: "table_name",
  },
};

export const synclogEnums = {
  tablename: "synclog",
  columns: {
    timestamp: "timestamp",
    deviceID: "deviceID",
  },
};
