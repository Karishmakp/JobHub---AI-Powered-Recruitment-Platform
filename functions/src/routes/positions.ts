import { Router, Request, Response } from "express";
import {
  listPositions,
  getPosition,
  createPosition
} from "../services/positionsService";

import { requireAuth } from "../middleware/auth";


const router = Router();

console.log("POSITIONS ROUTER REGISTERED");

// GET ALL POSITIONS

router.get(
  "/",
  requireAuth,
  async (_req: Request, res: Response)=>{

    try {

      const positions =
        await listPositions();

      res.json({
        positions
      });


    } catch(err){

      console.error(err);

      res.status(500).json({
        error:"Could not load positions"
      });

    }

});




// CREATE POSITION

router.post(
  "/",
  requireAuth,
  async(req:Request,res:Response)=>{

    try {

      const {

        title,
        level,
        department,
        location,
        salaryMin,
        salaryMax,
        description

      } = req.body;



      if(
        !title ||
        !level ||
        !department ||
        !location ||
        !salaryMin ||
        !salaryMax ||
        !description
      ){

        return res.status(400).json({
          error:"All fields are required"
        });

      }



      const position =
        await createPosition({

          title,
          level,
          department,
          location,

          salaryMin:Number(salaryMin),
          salaryMax:Number(salaryMax),

          description,

          postedOn:
            new Date().toISOString()

        });



      res.status(201).json({
        position
      });



    }catch(err){

      console.error(
        "Create position error",
        err
      );


      res.status(500).json({
        error:"Could not create position"
      });

    }

});





// GET SINGLE POSITION

router.get(
 "/:id",
 requireAuth,
 async(req:Request,res:Response)=>{

  try{


    const position =
      await getPosition(
        req.params.id
      );


    if(!position){

      return res.status(404).json({
        error:"Position not found"
      });

    }


    res.json({
      position
    });


  }catch(err){

    res.status(500).json({
      error:"Could not load position"
    });

  }

});


export default router;