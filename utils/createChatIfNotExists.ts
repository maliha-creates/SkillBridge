// utils/createChatIfNotExists.ts
import {
  addDoc,
  collection,
  DocumentData,
  getDocs,
  query,
  QueryDocumentSnapshot,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../firebaseConfig";

// Define chat type
interface Chat {
  id: string;
  participants: string[];
  subject: string;
  lastMessage: string;
  lastUpdated: any; // Firestore timestamp
}

export const createChatIfNotExists = async (
  teacherId: string,
  learnerId: string,
  subject: string
): Promise<string> => {
  try {
    // Query chats where teacher is a participant
    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", teacherId)
    );

    const querySnapshot = await getDocs(q);

    let existingChat: Chat | null = null;

    querySnapshot.forEach((docSnap: QueryDocumentSnapshot<DocumentData>) => {
      const data = docSnap.data() as Omit<Chat, "id">;
      if (data.participants.includes(learnerId)) {
        existingChat = { id: docSnap.id, ...data };
      }
    });

    if (existingChat) {
      return (existingChat as Chat).id; // ✅ explicitly cast
    }

    // Otherwise create a new chat
    const newChatRef = await addDoc(collection(db, "chats"), {
      participants: [teacherId, learnerId],
      subject,
      lastMessage: "",
      lastUpdated: serverTimestamp(),
    });

    return newChatRef.id;
  } catch (error) {
    console.error("Error creating chat:", error);
    throw error;
  }
};



