/* ============================================================
   BANWAO — SITE CONFIG
   ------------------------------------------------------------
   Sirf ye file edit karein. Website automatically update ho jayegi.

   1) whatsapp: country code ke saath, bina + ya spaces ke.
      Example: India -> 919876543210
   2) email: aapka contact email.
   3) instagram: poora profile URL (optional).
   4) formEndpoint: optional. Formspree/Getform ka endpoint daal dein
      toh brief automatically aapke email par aayega.
      Example: "https://formspree.io/f/xxxxxxxx"

   5) adminPassHash: admin login ka SHA-256 hash.
      Default passcode: Banwao@2026
      Badalne ke liye tools/passcode.html kholein.
   6) leadsEndpoint: optional. Agar aapke paas leads ka JSON API ho
      toh admin dashboard wahan se leads load karega.

   Jab tak whatsapp/email khali hain, form ke success screen par
   setup note dikhega aur contact links hidden rahenge.
   README me 2-minute setup likha hai.
   ============================================================ */

window.BANWAO_CONFIG = {
  whatsapp: "917828854123",       // +91 78288 54123 — WhatsApp message only
  email: "",                      // TODO: apna email yahan daalein
  instagram: "",                  // optional
  formEndpoint: "",               // optional (Formspree etc.)

  // Admin login (admin.html). Default passcode: Banwao@2026
  adminPassHash: "7bfcd22530bcec07ce33f07e7db4e15d10d1f788a528b97909806230e91d2477",
  leadsEndpoint: ""               // optional GET endpoint returning a JSON array
};
