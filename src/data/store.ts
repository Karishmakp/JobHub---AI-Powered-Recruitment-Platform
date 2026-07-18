import { auth, API_BASE_URL } from "../firebase";
import { Application, ApplicationStatus, Position, VoiceExtractResponse } from "../types";


async function authHeaders(): Promise<Record<string, string>> {

  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be signed in.");
  }

  const token = await currentUser.getIdToken(true);

  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
}



async function handleResponse<T>(res: Response): Promise<T> {

  const data = await res.json().catch(() => ({}));


  if (!res.ok) {

    throw new Error(
      data.error ||
      `Request failed with status ${res.status}`
    );

  }


  return data as T;
}



// =====================
// POSITIONS
// =====================


export async function fetchPositions(): Promise<Position[]> {

  const headers = await authHeaders();


  const res = await fetch(
    `${API_BASE_URL}/positions`,
    {
      method: "GET",
      headers
    }
  );


  const data =
    await handleResponse<{
      positions?: Position[]
    }>(res);


  return data.positions ?? [];

}





export async function fetchPositionById(
  id: string
): Promise<Position | undefined> {


  const headers = await authHeaders();


  const res =
    await fetch(
      `${API_BASE_URL}/positions/${id}`,
      {
        headers
      }
    );


  if (res.status === 404) {
    return undefined;
  }


  const data =
    await handleResponse<{
      position: Position
    }>(res);


  return data.position;

}





export async function createPosition(
  input: Omit<Position, "id">
): Promise<Position> {


  const headers =
    await authHeaders();



  const res =
    await fetch(
      `${API_BASE_URL}/positions`,
      {
        method: "POST",

        headers: {
          ...headers,
          "Content-Type": "application/json"
        },

        body: JSON.stringify(input)

      }
    );



  const data =
    await handleResponse<{
      position: Position
    }>(res);



  return data.position;

}



// =====================
// APPLICATIONS
// =====================



export async function fetchApplicationsByUser(
  _userId: string
): Promise<Application[]> {


  const headers = await authHeaders();


  const res = await fetch(
    `${API_BASE_URL}/applications/me`,
    {
      headers
    }
  );


  const data =
    await handleResponse<{
      applications?: Application[]
    }>(res);



  return data.applications ?? [];

}






export async function fetchAllApplications()
: Promise<Application[]> {


  const headers = await authHeaders();


  const res = await fetch(
    `${API_BASE_URL}/applications`,
    {
      headers
    }
  );



  const data =
    await handleResponse<{
      applications?: Application[]
    }>(res);



  return data.applications ?? [];

}







export async function hasAppliedToPosition(
  _userId: string,
  positionId: string
): Promise<boolean> {


  const headers =
    await authHeaders();



  const res =
    await fetch(
      `${API_BASE_URL}/applications/check/${positionId}`,
      {
        headers
      }
    );



  const data =
    await handleResponse<{
      applied?: boolean
    }>(res);



  return data.applied ?? false;

}






// =====================
// SUBMIT APPLICATION
// =====================



export interface ApplicationFormInput {

  firstName: string;
  lastName: string;
  phone: string;
  positionId: string;
  totalExperience: number;
  relevantExperience: number;
  currentCTC: number;
  expectedCTC: number;
  noticePeriod: string;
  currentLocation: string;
  relocate: boolean;
  highestDegree: string;
  stream: string;
  graduationYear: number;
  aboutYourself: string;

}






export async function submitApplication(
  input: ApplicationFormInput,
  resumeFile: File
): Promise<Application> {


  const headers =
    await authHeaders();



  const formData =
    new FormData();



  Object.entries(input)
    .forEach(([key, value]) => {

      formData.append(
        key,
        String(value)
      );

    });




  formData.append(
    "resume",
    resumeFile
  );




  const res =
    await fetch(
      `${API_BASE_URL}/applications`,
      {
        method: "POST",

        headers: {
          Authorization: headers.Authorization,
          Accept: "application/json",
        },

        body: formData,
      }
    );



  const data =
    await handleResponse<{
      application: Application
    }>(res);



  return data.application;

}







export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<void> {



  const headers =
    await authHeaders();




  const res =
    await fetch(
      `${API_BASE_URL}/applications/${id}/status`,
      {
        method: "PATCH",

        headers: {
          ...headers,
          "Content-Type": "application/json"
        },


        body: JSON.stringify({
          status
        })

      }
    );



  await handleResponse(res);

}







export async function analyzeApplication(
  id: string
): Promise<Application> {


  const headers =
    await authHeaders();



  const res =
    await fetch(
      `${API_BASE_URL}/applications/${id}/analyze`,
      {
        method: "POST",

        headers: {
          ...headers,
          "Content-Type": "application/json"
        },
      }
    );



  const data =
    await handleResponse<{
      application: Application
    }>(res);



  return data.application;

}






// =====================
// VOICE APPLICATION ASSISTANT
// =====================



export async function voiceExtractField(
  transcript: string,
  formState: Record<string, unknown>,
  positions: Position[],
): Promise<VoiceExtractResponse> {


  const headers =
    await authHeaders();



  const res =
    await fetch(
      `${API_BASE_URL}/voice/extract`,
      {
        method: "POST",

        headers: {
          ...headers,
          "Content-Type": "application/json"
        },


        body: JSON.stringify({
          transcript,
          formState,
          positions
        }),

      }
    );



  return handleResponse<VoiceExtractResponse>(res);

}