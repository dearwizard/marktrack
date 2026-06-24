const admin = require('firebase-admin');
const serviceAccount = require('d:\\internship\\marktrack-6a4bb-firebase-adminsdk-fbsvc-bc6755d6c6.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function check() {
  console.log("Fetching users from Firestore...");
  const snap = await db.collection("users").get();
  console.log("Total users found:", snap.size);
  snap.forEach(doc => {
    const data = doc.data();
    console.log(`User: ${data.email} | Role: ${data.role} | Name: ${data.full_name}`);
  });
}

check().catch(console.error);
