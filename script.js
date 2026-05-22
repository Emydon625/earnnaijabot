let tg = window.Telegram.WebApp;
tg.expand();

// ===============================
// 🔥 FIREBASE SETUP
// ===============================
const firebaseConfig = {
  apiKey: "PASTE_HERE",
  authDomain: "PASTE_HERE",
  projectId: "PASTE_HERE",
  storageBucket: "PASTE_HERE",
  messagingSenderId: "PASTE_HERE",
  appId: "PASTE_HERE"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ===============================
// 👤 USER DATA
// ===============================
let user = tg.initDataUnsafe?.user;
let userId = user ? user.id.toString() : "guest";

// referral
let urlParams = new URLSearchParams(window.location.search);
let refId = urlParams.get("ref");

// ===============================
// 🚀 INIT USER
// ===============================
function initUser() {
  db.collection("users").doc(userId).get().then(doc => {

    if (!doc.exists) {
      db.collection("users").doc(userId).set({
        balance: 0,
        userId: userId,
        referredBy: refId || null,
        createdAt: new Date()
      });

      // referral reward
      if (refId && refId !== userId) {
        db.collection("users").doc(refId).update({
          balance: firebase.firestore.FieldValue.increment(20)
        });
      }
    }

    loadBalance();
  });
}

// ===============================
// 💰 LIVE BALANCE
// ===============================
function loadBalance() {
  db.collection("users").doc(userId).onSnapshot(doc => {
    if (doc.exists) {
      document.getElementById("balance").innerText =
        "Balance: " + doc.data().balance + " coins";
    }
  });
}

// ===============================
// 🎁 REWARD SYSTEM (PROFESSIONAL)
// ===============================
function showMessage() {

  // anti-spam (5 seconds)
  if (window.lastClick && Date.now() - window.lastClick < 5000) {
    alert("Wait a few seconds before claiming again!");
    return;
  }
  window.lastClick = Date.now();

  // 🔥 ADS TRIGGER (Popunder or ad network)
  window.open(window.location.href, "_blank");

  let reward = 10;

  db.collection("users").doc(userId).update({
    balance: firebase.firestore.FieldValue.increment(reward)
  });

  alert("You earned " + reward + " coins!");
}

// ===============================
// 🔗 REFERRAL SYSTEM
// ===============================
function getReferralLink() {
  let link = "https://jazzy-madeleine-bd0cc5.netlify.app/?ref=" + userId;
  alert("Your referral link:\n" + link);
}

// ===============================
// 💸 WITHDRAW SYSTEM
// ===============================
function requestWithdraw() {

  db.collection("users").doc(userId).get().then(doc => {

    let balance = doc.data().balance;

    if (balance < 1000) {
      alert("Minimum withdrawal is 1000 coins!");
      return;
    }

    let amount = prompt("Enter amount to withdraw:");

    if (!amount || amount <= 0 || amount > balance) {
      alert("Invalid amount!");
      return;
    }

    db.collection("withdrawals").add({
      userId: userId,
      amount: amount,
      status: "pending",
      time: new Date()
    });

    alert("Withdrawal submitted successfully!");
  });
}

// ===============================
// 🚀 START APP
// ===============================
initUser();