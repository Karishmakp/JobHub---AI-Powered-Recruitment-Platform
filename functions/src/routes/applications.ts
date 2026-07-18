
import { Router, Response } from "express";
import Busboy from "busboy";

import {
  AuthedRequest,
  requireAuth,
  requireRole,
} from "../middleware/auth";

import {
  validateApplicationInput,
  isValidResumeFile,
  isValidStatusTransition,
} from "../utils/validation";

import {
  createApplication,
  listAllApplications,
  listApplicationsForUser,
  hasAppliedToPosition,
  updateApplicationStatus,
  uploadResume,
  DuplicateApplicationError,
  PositionNotFoundError,
  reanalyzeApplication,
} from "../services/applicationsService";

import {
  ApplicationInput,
  ApplicationStatus,
} from "../types";


const router = Router();

const MAX_FILE_SIZE = 700 * 1024;


interface ParsedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
}


/*
 Render compatible multipart parser

 Firebase Functions gives req.rawBody.
 Render does not.

 This version reads the incoming request stream directly.
*/
function parseMultipart(
  req: AuthedRequest
): Promise<{
  fields: Record<string,string>;
  file?: ParsedFile;
}> {

  return new Promise((resolve,reject)=>{


    const bb = Busboy({

      headers:{
        "content-type":
          req.headers["content-type"] || "",
      },

      limits:{
        fileSize: MAX_FILE_SIZE,
      }

    });



    const fields:Record<string,string> = {};

    let file:ParsedFile | undefined;

    let fileTooLarge=false;



    bb.on(
      "field",
      (name,value)=>{

        fields[name]=value;

      }
    );



    bb.on(
      "file",
      (_name,stream,info)=>{


        const chunks:Buffer[]=[];



        stream.on(
          "data",
          (chunk)=>{

            chunks.push(chunk);

          }
        );



        stream.on(
          "limit",
          ()=>{

            fileTooLarge=true;

          }
        );



        stream.on(
          "end",
          ()=>{


            if(!fileTooLarge){

              file={
                buffer:
                  Buffer.concat(chunks),

                originalname:
                  info.filename,

                mimetype:
                  info.mimeType,
              };

            }


          }
        );


      }
    );



    bb.on(
      "error",
      reject
    );



    bb.on(
      "finish",
      ()=>{


        if(fileTooLarge){

          const err:any =
            new Error(
              "File too large"
            );

          err.code =
            "LIMIT_FILE_SIZE";


          return reject(err);

        }



        resolve({
          fields,
          file
        });


      }
    );



    // IMPORTANT FOR RENDER
    req.pipe(bb);


  });

}






// GET ALL APPLICATIONS (ADMIN)

router.get(
"/",
requireAuth,
requireRole("admin"),
async (_req,res:Response)=>{

  try{

    const applications =
      await listAllApplications();


    res.json({
      applications
    });


  }catch(err){

    console.error(
      "Failed to list applications",
      err
    );


    res.status(500).json({
      error:
       "Could not load applications."
    });

  }

});






// GET MY APPLICATIONS

router.get(
"/me",
requireAuth,
async(req:AuthedRequest,res:Response)=>{


  try{


    const applications =
      await listApplicationsForUser(
        req.uid!
      );


    res.json({
      applications
    });


  }catch(err){


    console.error(err);


    res.status(500).json({
      error:
       "Could not load your applications."
    });


  }


});







// CHECK APPLICATION

router.get(
"/check/:positionId",
requireAuth,
async(req:AuthedRequest,res:Response)=>{


try{


const applied =
 await hasAppliedToPosition(
   req.uid!,
   req.params.positionId
 );


res.json({
 applied
});


}catch(err){


console.error(err);


res.status(500).json({
 error:
 "Could not check application status."
});


}


});







// CREATE APPLICATION

router.post(
"/",
requireAuth,
async(req:AuthedRequest,res:Response)=>{


try{


let fields:Record<string,string>;

let file:ParsedFile | undefined;



try{


const parsed =
 await parseMultipart(req);


fields =
 parsed.fields;


file =
 parsed.file;



}catch(err:any){


console.error(
"Upload parsing error",
err
);


if(err.code==="LIMIT_FILE_SIZE"){

return res.status(400).json({

error:"Validation failed.",

fieldErrors:{
resume:
"Resume must be smaller than 700KB."
}

});


}


return res.status(400).json({

error:
"Could not process uploaded file."

});


}







const input:Partial<ApplicationInput>={


firstName:
fields.firstName,


lastName:
fields.lastName,


phone:
fields.phone,


positionId:
fields.positionId,


totalExperience:
Number(fields.totalExperience),


relevantExperience:
Number(fields.relevantExperience),


currentCTC:
Number(fields.currentCTC),


expectedCTC:
Number(fields.expectedCTC),


noticePeriod:
fields.noticePeriod,


currentLocation:
fields.currentLocation,


relocate:
fields.relocate==="true",


highestDegree:
fields.highestDegree,


stream:
fields.stream,


graduationYear:
Number(fields.graduationYear),


aboutYourself:
fields.aboutYourself,

};





const {
valid,
errors
}=validateApplicationInput(input);



if(!valid){

return res.status(400).json({

error:
"Validation failed.",

fieldErrors:
errors

});

}






if(!file){

return res.status(400).json({

error:
"Validation failed.",

fieldErrors:{
resume:
"Resume file is required."
}

});

}





if(
!isValidResumeFile(
file.originalname,
file.mimetype
)
){

return res.status(400).json({

error:
"Validation failed.",

fieldErrors:{
resume:
"Only PDF or DOC/DOCX files are accepted."
}

});

}






const resumeUrl =
 await uploadResume({

 userId:req.uid!,

 originalName:
 file.originalname,

 mimeType:
 file.mimetype,

 buffer:
 file.buffer,

});







const application =
 await createApplication(

 req.uid!,

 req.email || fields.email,

 input as ApplicationInput,

 {

 url:resumeUrl,

 fileName:
 file.originalname,

 }

);





res.status(201).json({
application
});




}catch(err){


if(err instanceof DuplicateApplicationError){

return res.status(409).json({
error:err.message
});

}



if(err instanceof PositionNotFoundError){

return res.status(404).json({
error:err.message
});

}



console.error(
"Failed to submit application",
err
);


res.status(500).json({

error:
"Could not submit your application. Please try again."

});


}


});








// AI ANALYSIS

router.post(
"/:id/analyze",
requireAuth,
requireRole("admin"),
async(req:AuthedRequest,res:Response)=>{


try{


const application =
 await reanalyzeApplication(
 req.params.id
 );


res.json({
application
});


}catch(err){


console.error(err);


res.status(500).json({

error:
"Could not analyze application."

});


}


});








// UPDATE STATUS

router.patch(
"/:id/status",
requireAuth,
requireRole("admin"),
async(req:AuthedRequest,res:Response)=>{


try{


const {
status
}=req.body;



if(
!status ||
!isValidStatusTransition(status)
){

return res.status(400).json({

error:
"Invalid status value."

});

}




await updateApplicationStatus(
req.params.id,
status as ApplicationStatus
);



res.json({
success:true
});



}catch(err){


console.error(err);


res.status(500).json({

error:
"Could not update application status."

});


}


});




export default router;

