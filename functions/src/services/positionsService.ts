import { getDb } from "../firebaseAdmin";
import { PositionDoc } from "../types";

const POSITIONS_COLLECTION = "positions";


export async function listPositions(): Promise<PositionDoc[]> {
  const db = getDb();

  const snapshot = await db
    .collection(POSITIONS_COLLECTION)
    .orderBy("postedOn", "desc")
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<PositionDoc, "id">),
  }));
}



export async function createPosition(
  data: Omit<PositionDoc, "id">
): Promise<PositionDoc> {

  const db = getDb();

  const docRef = await db
    .collection(POSITIONS_COLLECTION)
    .add(data);


  return {
    id: docRef.id,
    ...data,
  };
}



export async function getPosition(
  id: string
): Promise<PositionDoc | null> {

  const db = getDb();

  const doc =
    await db
      .collection(POSITIONS_COLLECTION)
      .doc(id)
      .get();


  if (!doc.exists) return null;


  return {
    id: doc.id,
    ...(doc.data() as Omit<PositionDoc,"id">),
  };
}