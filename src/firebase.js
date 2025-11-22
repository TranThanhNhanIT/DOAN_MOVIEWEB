// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { 
    createUserWithEmailAndPassword, 
    getAuth, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged,
    getIdTokenResult
} from "firebase/auth";
import { 
    addDoc, 
    collection, 
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc
} from "firebase/firestore";
import { toast } from "react-toastify";

// Cấu hình Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAZ3HBrXRNdGTCWttociMKUn1ut81QK8X0",
  authDomain: "movieweb-67ae4.firebaseapp.com",
  projectId: "movieweb-67ae4",
  storageBucket: "movieweb-67ae4.firebasestorage.app",
  messagingSenderId: "814414027514",
  appId: "1:814414027514:web:3ac7fdfab465d035048743"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Danh sách email admin (chuẩn hóa về lowercase)
const ADMIN_EMAILS = [
    'admin@movieweb.com', 
    'your-email@gmail.com',
    'nhanit@gmail.com'
].map(e => e.toLowerCase());

// ---------------- SIGNUP ----------------
const signup = async (name, email, password) => {
    try {
        email = email.trim().toLowerCase(); // chuẩn hóa email

        const res = await createUserWithEmailAndPassword(auth, email, password);
        const user = res.user;

        const isAdmin = ADMIN_EMAILS.includes(email);

        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            name,
            authProvider: "local",
            email,
            isAdmin: isAdmin,
            createdAt: new Date()
        });

        toast.success(isAdmin ? 'Admin account created successfully!' : 'Account created successfully!');

    } catch (error) {
        console.log(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
};

// ---------------- LOGIN ----------------
const login = async (email, password) => {
    try {
        email = email.trim().toLowerCase(); // chuẩn hóa email
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        console.log(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
};

// ---------------- LOGOUT ----------------
const logout = () => {
    signOut(auth);
};

// ---------------- CHECK ADMIN ----------------
const checkAdmin = async (user) => {
    if (!user) return false;

    try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
            return userDoc.data().isAdmin || false;
        }
        return false;
    } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
    }
};

// ---------------- SET USER AS ADMIN ----------------
const setUserAsAdmin = async (userId, isAdmin = true) => {
    try {
        await updateDoc(doc(db, "users", userId), {
            isAdmin: isAdmin,
            updatedAt: new Date()
        });
        return true;
    } catch (error) {
        console.error('Error setting admin:', error);
        return false;
    }
};

// ---------------- EXPORT ----------------
export { 
    auth, 
    db, 
    login, 
    signup, 
    logout, 
    checkAdmin, 
    setUserAsAdmin,
    onAuthStateChanged,
    getIdTokenResult 
};
export default app;
