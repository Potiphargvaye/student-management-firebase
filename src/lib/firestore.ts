import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../firebase/config";
import type {
  AttendanceRecord,
  AttendanceStatus,
  LeaveRequest,
  LeaveType,
  StudentRecord,
  UserProfile,
  UserRole,
} from "../types";

// ---------------------------------------------------------------------------
// USERS
// ---------------------------------------------------------------------------

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<UserProfile, "uid">) };
}

export async function createUserProfile(
  uid: string,
  name: string,
  email: string,
  role: UserRole
): Promise<void> {
  await setDoc(doc(db, "users", uid), {
    name,
    email,
    role,
    createdAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// ATTENDANCE
// ---------------------------------------------------------------------------

export function subscribeToStudentAttendance(
  studentId: string,
  onData: (records: AttendanceRecord[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "attendance"),
    where("studentId", "==", studentId),
    orderBy("date", "desc")
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, "id">) })));
  });
}

export function subscribeToAllAttendance(
  onData: (records: AttendanceRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, "attendance"), orderBy("date", "desc"));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, "id">) })));
  });
}

export async function markAttendance(
  studentId: string,
  studentName: string,
  date: string,
  status: AttendanceStatus,
  markedBy: string
): Promise<void> {
  await addDoc(collection(db, "attendance"), {
    studentId,
    studentName,
    date,
    status,
    markedBy,
    createdAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// LEAVE REQUESTS
// ---------------------------------------------------------------------------

export function subscribeToStudentLeaveRequests(
  studentId: string,
  onData: (records: LeaveRequest[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "leaveRequests"),
    where("studentId", "==", studentId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeaveRequest, "id">) })));
  });
}

export function subscribeToPendingLeaveRequests(
  onData: (records: LeaveRequest[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "leaveRequests"),
    where("status", "==", "pending"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeaveRequest, "id">) })));
  });
}

export async function submitLeaveRequest(
  studentId: string,
  studentName: string,
  type: LeaveType,
  startDate: string,
  endDate: string,
  reason: string
): Promise<void> {
  await addDoc(collection(db, "leaveRequests"), {
    studentId,
    studentName,
    type,
    startDate,
    endDate,
    reason,
    status: "pending",
    createdAt: serverTimestamp(),
    reviewedBy: null,
    reviewedAt: null,
  });
}

export async function reviewLeaveRequest(
  requestId: string,
  status: "approved" | "rejected",
  reviewedBy: string
): Promise<void> {
  await updateDoc(doc(db, "leaveRequests", requestId), {
    status,
    reviewedBy,
    reviewedAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// STUDENTS (teacher-facing directory, separate from auth accounts)
// ---------------------------------------------------------------------------

export function subscribeToStudents(onData: (records: StudentRecord[]) => void): Unsubscribe {
  const q = query(collection(db, "students"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentRecord, "id">) })));
  });
}

export async function addStudentRecord(name: string, email: string): Promise<void> {
  // NOTE: This only creates a Firestore directory record — it does NOT
  // create a Firebase Authentication account, since doing that securely
  // requires the Firebase Admin SDK on a server, not the client SDK.
  // The student still needs to self-register with this email to get an
  // actual login. See README for the recommended production flow.
  await addDoc(collection(db, "students"), {
    name,
    email,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

///new 
export function subscribeToRegisteredStudents(
  onData: (records: StudentRecord[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "users"),
    where("role", "==", "student")
  );

  return onSnapshot(q, (snap) => {
    onData(
      snap.docs.map((d) => {
        const data = d.data() as Omit<UserProfile, "uid">;

        return {
          id: d.id,
          name: data.name,
          email: data.email,
          status: "active",
          createdAt: data.createdAt,
        } as StudentRecord;
      })
    );
  });
}