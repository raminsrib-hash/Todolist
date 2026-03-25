import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

// // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCA8QfRUjFjgAwjXxnntEr48wEm0goYxDA",
  authDomain: "todolist-ab177.firebaseapp.com",
  projectId: "todolist-ab177",
  storageBucket: "todolist-ab177.firebasestorage.app",
  messagingSenderId: "976166284973",
  appId: "1:976166284973:web:7654a7434d013d7a36e024",
  measurementId: "G-6DC1KNJE37"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

export default function SharedTodoApp() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [category, setCategory] = useState("General");
  const [categories, setCategories] = useState(["General"]);
  const [newCategory, setNewCategory] = useState("");

  // 🔐 Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const login = () => signInWithPopup(auth, provider);
  const logout = () => signOut(auth);

  // 🔄 Realtime Tasks Sync
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "tasks"), (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // ➕ Add Task
  const addTask = async () => {
    if (!text.trim() || !user) return;
    await addDoc(collection(db, "tasks"), {
      text,
      done: false,
      category,
      createdBy: user.displayName,
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  // ✅ Toggle
  const toggleTask = async (id, done) => {
    await updateDoc(doc(db, "tasks", id), { done: !done });
  };

  // ❌ Delete
  const removeTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  // 🗂 Add Category
  const addCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory)) return;
    setCategories([...categories, newCategory]);
    setNewCategory("");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100">
        <button
          onClick={login}
          className="px-6 py-3 bg-black text-white rounded-2xl shadow"
        >
          Login with Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 flex justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-semibold">Shared Todo</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-500">
              {user.displayName}
            </span>
            <button
              onClick={logout}
              className="text-sm text-neutral-400 hover:text-black"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Add Task */}
        <div className="flex gap-2">
          <input
            className="flex-1 border rounded-xl px-3 py-2"
            placeholder="Add a task..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />

          <select
            className="border rounded-xl px-3 py-2 bg-white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <button
            onClick={addTask}
            className="bg-black text-white px-4 py-2 rounded-xl"
          >
            Add
          </button>
        </div>

        {/* Categories */}
        <div className="flex gap-2">
          <input
            className="flex-1 border rounded-xl px-3 py-2"
            placeholder="New category..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
          />
          <button
            onClick={addCategory}
            className="px-4 py-2 border rounded-xl"
          >
            Add Category
          </button>
        </div>

        {/* Task List */}
        <div className="space-y-2">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between border rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggleTask(t.id, t.done)}
                />
                <div>
                  <p className={t.done ? "line-through text-neutral-400" : ""}>
                    {t.text}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {t.category} • by {t.createdBy}
                  </p>
                </div>
              </div>

              <button
                onClick={() => removeTask(t.id)}
                className="text-xs text-red-400 hover:text-red-600"
              >
                Delete
              </button>
            </div>
          ))}

          {tasks.length === 0 && (
            <p className="text-sm text-neutral-400 text-center py-6">
              No tasks yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
