import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";

// Server-only access to Firebase, for reminders. Needs FIREBASE_SERVICE_ACCOUNT.

function app() {
  const [existing] = getApps();
  if (existing) return existing;
  const account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!);
  return initializeApp({
    credential: cert(account),
    databaseURL:
      process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || `https://${account.project_id}-default-rtdb.firebaseio.com`,
  });
}

export const adminDb = () => getDatabase(app());

/** The signed-in user a request comes from, from its `Authorization: Bearer <ID token>`. */
export async function requestUid(req: Request): Promise<string | null> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  try {
    return (await getAuth(app()).verifyIdToken(token)).uid;
  } catch {
    return null;
  }
}
