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
    console.log(`  Institution: ${data.institution}`);
    console.log(`  Activity Type: ${data.activity_type}`);
    console.log(`  Cost of Visit: ${data.cost_of_visit}`);
    console.log(`  Number of Final Year Students: ${data.number_of_final_year_students}`);
    console.log(`  User ID: ${data.user_id}`);
    console.log(`  Submitted At: ${data.submitted_at?.toDate?.() || data.submitted_at}`);
    console.log(`  Extra Fields:`, data.extra_fields);
  });
}

check().catch(console.error);
