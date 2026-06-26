const admin = require('firebase-admin');
const serviceAccount = require('../marktrack-6a4bb-firebase-adminsdk-fbsvc-bc6755d6c6.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function check() {
  console.log("Fetching all reports via Admin SDK...");
  const snap = await db.collection("reports").get();
  console.log("Total reports found:", snap.size);
  snap.forEach(doc => {
    const data = doc.data();
    console.log(`Report ID: ${doc.id}`);
    console.log(JSON.stringify(data, null, 2));
  });
}

check().catch(console.error);
