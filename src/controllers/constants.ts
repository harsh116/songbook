import type { ErrorPageObject } from "../types/index.js";

export const error500PageOptions: ErrorPageObject = {
  title: "Error",
  errorHttpCode: "500 Error",
  errorHeading: "Something wrong",
  errorMessage: "",
};

export const error404PageOptions: ErrorPageObject = {
  title: "Not Found",
  errorHttpCode: "404 Error",
  errorHeading: "Lyrics not found",
  errorMessage: "Sorry, the song lyrics you are looking for could not be found",
};

export const error400PageOptions: ErrorPageObject = {
  title: "Bad Request",
  errorHttpCode: "400 Error",
  errorHeading: "Bad Keyword",
  errorMessage: "Make sure to have a valid keyword or it is atleast non empty",
};
