import express from "express";
import { __dirname } from "./constants.js";
import { getLyrics } from "./controllers/getLyrics.js";
const PORT = process.env.PORT || 8089;
// const express = require('express')
const app = express();
app.use(express.static(__dirname + "/public"));
app.get("/getlyrics", getLyrics);
app.listen(PORT, () => {
    console.log("listening in PORT", PORT);
});
//# sourceMappingURL=app.js.map