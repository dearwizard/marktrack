const admin = require('firebase-admin');
const serviceAccount = require('../marktrack-6a4bb-firebase-adminsdk-fbsvc-bc6755d6c6.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function deleteMatchingReports() {
  console.log("Fetching matching reports to delete...");
  const snap = await db.collection("reports").get();
  
  let deletedCount = 0;
  
  for (const doc of snap.docs) {
    const data = doc.data();
    const type = data.activity_type;
    
    if (type === 'Meetings with Hospitals' || type === 'Meetings with Institutes') {
      console.log(`Deleting Report ID: ${doc.id} (Activity: "${type}", Institution: "${data.institution}")`);
      await db.collection("reports").doc(doc.id).delete();
      deletedCount++;
    }
  }
  
  console.log(`Done. Deleted ${deletedCount} reports.`);
}

deleteMatchingReports().catch(console.error);
