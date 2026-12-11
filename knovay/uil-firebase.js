/* UIL Practice (uil.knovay.com) — unique-visitor counter + issue reports.
   Same Firestore project and pattern as Calculo: each browser is counted once (localStorage guard)
   in its own field, stats/site.uilVisits, which the Knovay Stats page reads. Issue reports from the
   "Report an issue" button go to the feedback collection, like the ones from knovay.com. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, increment, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

var CFG = {
  apiKey: "AIzaSyB2YooHATeNcu_3lYzL7vOjTwpDDlP6I1U",
  authDomain: "geoproof-a2db0.firebaseapp.com",
  projectId: "geoproof-a2db0",
  storageBucket: "geoproof-a2db0.firebasestorage.app",
  messagingSenderId: "504119803431",
  appId: "1:504119803431:web:87f82a578f16367801d802"
};

export var app = null, db = null;   // shared with uil-sync.js (progress sync)
try { app = initializeApp(CFG, "uil"); db = getFirestore(app); } catch (e) { /* firebase unavailable: the site still works */ }

// Count this browser once, ever.
if (db) {
  try {
    if (!localStorage.getItem("uil:visited")) {
      setDoc(doc(db, "stats", "site"), { uilVisits: increment(1) }, { merge: true })
        .then(function(){ try { localStorage.setItem("uil:visited", "1"); } catch (e) {} })
        .catch(function(){});
    }
  } catch (e) {}
}

// Used by the "Report an issue" button in uil-labs.js.
window.knovayFeedback = function(payload){
  payload = payload || {};
  if (!db) return Promise.reject(new Error("offline"));
  return addDoc(collection(db, "feedback"), {
    // lengths match knovay.com's form and the proposed Firestore rules (knovay/firebase/firestore.rules.proposed)
    message: String(payload.message || "").slice(0, 5000),
    email:   String(payload.email   || "").slice(0, 254),
    site:    String(payload.site    || "UIL Practice").slice(0, 40),
    page:    String(payload.page    || "").slice(0, 2000),
    ua:      String(payload.ua      || "").slice(0, 512),
    createdAt: serverTimestamp()
  });
};
