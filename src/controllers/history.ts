
import type { Request, Response } from "express";
import type { ReqQuery } from "../types/index.js";



export const history = async (req: Request, res: Response) => {

     const queryObj: ReqQuery = req.query as ReqQuery;
   
     const { keyword} = queryObj;

     if(!keyword || keyword.length===0){
           res.render("pages/history");
     }
   
}