const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyAw0XIPalpkTRuTzIaKQVDxHj7L8tESQi4",
  authDomain: "marktrack-6a4bb.firebaseapp.com",
  projectId: "marktrack-6a4bb",
  storageBucket: "marktrack-6a4bb.firebasestorage.app",
  messagingSenderId: "245864552105",
  appId: "1:245864552105:web:4c51c6c177ff294a79bbb8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function check() {
  console.log("Fetching reports...");
  const snap = await getDocs(collection(db, "reports"));
  console.log("Total reports found:", snap.size);
  snap.forEach(doc => {
    const data = doc.data();
    console.log(`Report ID: ${doc.id}`);
    console.log(`  Institution: ${data.institution}`);
    console.log(`  Activity Type: ${data.activity_type}`);
    console.log(`  Cost of Visit: ${data.cost_of_visit}`);
    console.log(`  User ID: ${data.user_id}`);
    console.log(`  Submitted At: ${data.submitted_at?.toDate?.() || data.submitted_at}`);
  });
}

check().catch(console.error);
