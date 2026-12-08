# Banwao — website studio landing page

Ek conversion-focused landing page + project brief form, sirf website banwane walon ke liye.

- **Koi build step nahi** — plain HTML, CSS, JavaScript.
- **Mobile-first** design, fast load, SEO basics.
- **English headings + Hinglish detail** — professional look, friendly explanation.
- **3-step brief form** — project type, features, budget, timeline, contact.
- **Brief delivery** — WhatsApp par prefilled message, ya optional Formspree/email.
- **Admin lead desk** — passcode-protected page, local briefs + CSV export.
- **Config ek hi file me** — `config.js`.

Live site: **https://riyanxx960-ops.github.io/banwao/**

---

## 1. Kaise chalayein (local preview)

Folder ke andar terminal kholein:

```bash
python3 -m http.server 8000
```

Phir browser me kholen:

- Site: **http://localhost:8000**
- Admin: **http://localhost:8000/admin.html**

> Direct `index.html` double-click bhi kaam karega, lekin admin login aur form testing ke liye local server behtar hai.

---

## 2. 2-minute setup (zaroori)

`config.js` kholein aur apni details bharein:

```js
window.BANWAO_CONFIG = {
  whatsapp: "917828854123",       // country code + number, no + or spaces
  email: "",                      // optional
  instagram: "",                  // optional
  formEndpoint: "",               // optional — Formspree/Getform
  adminPassHash: "...",           // admin login ka SHA-256 hash
  leadsEndpoint: ""               // optional GET JSON endpoint
};
```

- WhatsApp number **country code ke saath** daalein, jaise India ke liye `917828854123`.
- Jab tak WhatsApp/email khali hain, form ke success screen par setup note dikhega aur direct contact links hidden rahenge. Ye jaan-boojh kar hai taaki galti se leads kahin aur na jaayein.
- `instagram` optional hai; khali chhodne par footer se hide ho jayega.

### Optional: automatic email leads (Formspree)

Agar aap chahte hain ki form submit hote hi brief aapke email par aa jaye:

1. [formspree.io](https://formspree.io) par free account banayein.
2. Ek form create karein; endpoint copy karein (jaise `https://formspree.io/f/abcdwxyz`).
3. `config.js` me `formEndpoint` me paste karein.

Ab submit hone par brief JSON format me aapke Formspree dashboard/email par aayega. Endpoint fail hone par site automatically WhatsApp fallback dikhati hai.

---

## 3. Admin lead desk (`admin.html`)

- URL: **`/admin.html`** — site par link intentionally nahi hai, ise bookmark karein.
- Passcode: **owner ke paas private hai** (repo me public nahi).
- Session: **2 hours** (browser band karne par logout)
- Dashboard: briefs search/filter, WhatsApp reply, phone copy, CSV export, local clear.

### Passcode badalna

1. `tools/passcode.html` kholein (local server ya live site par).
2. Naya passcode daalein, **Generate SHA-256 hash** dabayein.
3. Hash copy karke `config.js` ke `adminPassHash` me paste karein.
4. Commit + push karein.

Purana passcode turant band ho jayega. Hash public repo me rakhna safe hai — passcode nahi dikhta.

### Important: admin data kaise kaam karta hai

Ye static site hai, isliye admin page **server-side login nahi** hai:

- Dashboard **usi browser ke `localStorage`** se briefs padhta hai jahan form submit hua.
- Matlab: aapke phone/laptop par submit hue test briefs wahan dikhenge; doosre visitors ke browser ke briefs automatically yahan nahi aayenge.
- **Real leads WhatsApp par aate hain** — form submit ke baad visitor WhatsApp button dabata hai, poora brief aapke number par prefilled chala jata hai.
- Agar aapko sab leads ek centralized dashboard me chahiye, toh `leadsEndpoint` me apna JSON API daal sakte hain (Supabase/Firebase/Apps Script). Endpoint ko JSON array return karna hoga.
- Client-side passcode **real security nahi** hai. Isliye admin page par kabhi sensitive data (payments, passwords, customer documents) mat rakhein. Centralized admin ke liye Supabase Auth/Firebase Auth jaisa real auth use karein.

---

## 4. WhatsApp Business profile setup

Website se sirf **message** CTA jata hai. WhatsApp par calls band karne ke liye app settings me change karein.

**WhatsApp Business app me:**

1. **Settings → Business profile**
2. **Display name:** `Banwao`
3. **About:** `Website banwane ki ek hi jagah. Most websites in ~1 month. Message only — no calls.`
4. **Business description:**
   `Banwao sirf website projects ke liye hai — business websites, online stores, portfolios aur landing pages. 2-minute brief bhejein, 24 hours me reply, aur most websites ~1 month me live. Sirf WhatsApp message karein, call nahi.`
5. **Category:** `Web Designer` (ya `Software Company`)
6. **Greeting message:**
   `Hi! Banwao me message karne ke liye shukriya. Apna project type, budget aur timeline bhejein — main 24 hours me reply karunga. Sirf message, call nahi.`

**Calls silence karne ke liye:**

- WhatsApp → **Settings → Privacy → Calls → Silence unknown callers** on karein.
- Ya phone ke Do Not Disturb me unknown callers silence karein.
- Website se call button completely hata diya gaya hai; sirf WhatsApp message links hain.

> WhatsApp calls 100% block nahi hoti, lekin unknown callers silence ho sakte hain. Aap apne status/about me clearly likh sakte hain: **Message only — no calls.**

---

## 5. Form ka flow

1. **Step 1** — project type + description.
2. **Step 2** — features, budget, timeline.
3. **Step 3** — naam, WhatsApp, email (optional), consent.
4. Submit ke baad:
   - **WhatsApp configured** → "Send on WhatsApp" button, poora brief English me prefilled.
   - **Email configured** → "Send via email" button, poora brief prefilled.
   - **Formspree configured** → brief automatically POST hota hai.
   - **Kuch bhi configured nahi** → brief copy/download hota hai + setup note.

Brief visitor ke device par `localStorage` me bhi save hota hai (last 100), admin page ke liye. Ye aapke paas automatically nahi aata — delivery ke liye WhatsApp/email/Formspree hi use karein.

**1 month delivery:** site par claim hai "Your website. One month." / "~1 month". Exact timeline brief ke baad confirm hoti hai; simple landing page 7–10 din, online store 4–6 hafte.

---

## 6. Deploy (free options)

### GitHub Pages (recommended)

1. GitHub par naya repo banayein (jaise `banwao`), public rakhein.
2. Is folder ki files repo ke root me push karein.
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder: `/ (root)` → Save.
4. 1–2 minute me site live: `https://<username>.github.io/banwao/`

> Site ke saare paths relative hain, isliye project subpath par bhi sahi chalegi. Repo ka naam `username.github.io` rakhein toh site root par milegi.

### Netlify Drop (sabse aasan)

1. [app.netlify.com/drop](https://app.netlify.com/drop) kholein.
2. Poore `banwao` folder ko drag-and-drop karein.
3. Site live. Custom domain baad me add kar sakte hain.

### Vercel

1. Folder ko GitHub par push karein.
2. [vercel.com](https://vercel.com) par import karein.
3. Framework: **Other**, build command khali, output directory `.`.

### Apna domain

- Domain kharidein (Namecheap, GoDaddy, Cloudflare, etc.).
- Hosting ke dashboard me custom domain add karein.
- `index.html` ke `<head>` me `og:image`, `og:url` aur canonical URL apne domain par update karein.

---

## 7. Customize

| Kya badalna hai | Kahan |
| --- | --- |
| WhatsApp / email / Instagram | `config.js` |
| Admin passcode hash / leads endpoint | `config.js` |
| Prices, services, FAQ, copy | `index.html` |
| Colors, fonts, spacing | `styles.css` (`:root` variables) |
| Admin page design | `admin.css` |
| Form fields / options | `index.html` + `script.js` |
| Brand name | `index.html` (header, footer, title) |
| SEO title/description | `index.html` ke `<head>` me |
| Social share image | `assets/og.png` (`tools/og-card.html` source) |

**Colors** `styles.css` ke top par hain:

```css
--paper: #f4efe4;
--ink: #161a14;
--orange: #f2542d;
--lime: #d8f27a;
--green: #1d4a36;
```

---

## 8. Files

```
banwao/
├── index.html          # poora page + form
├── styles.css          # design system + responsive CSS
├── script.js           # nav, reveal, form validation, delivery
├── config.js           # contact details + admin hash
├── admin.html          # login + lead desk
├── admin.css           # admin styles
├── admin.js            # passcode gate, lead viewer, CSV
├── assets/
│   ├── favicon.svg
│   └── og.png          # social share preview
├── tools/
│   ├── og-card.html    # og.png generate karne ka source
│   └── passcode.html   # naya admin passcode hash generator
├── .nojekyll           # GitHub Pages ke liye
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## 9. Test checklist

- [ ] `config.js` me apna WhatsApp/email daala.
- [ ] Mobile par form 3 steps me chalta hai.
- [ ] Bina required field ke Next dabane par error dikhta hai.
- [ ] Submit ke baad WhatsApp button sahi number kholta hai.
- [ ] WhatsApp message English me project details ke saath khulta hai.
- [ ] Admin login apne private passcode se khulta hai, galat passcode error dikhata hai.
- [ ] Admin dashboard me test brief dikhta hai, search/filter/CSV kaam karta hai.
- [ ] Footer ke contact links update hue hain.
- [ ] `#brief` par "Start a project" scroll karta hai.
- [ ] GitHub Pages live hone ke baad `og:image` ka absolute URL set hai.

---

## 10. Privacy note

Form visitor ki details sirf project inquiry ke liye collect karta hai. Agar aap analytics ya Formspree add karte hain, apni privacy policy link footer me add karna behtar hoga. Abhi site koi third-party tracking script load nahi karti.

---

## 11. Live karne se pehle

- `config.js` me **asli WhatsApp number** aur (optional) email bharein.
- Admin passcode badalna ho toh `tools/passcode.html` use karein.
- `index.html` me prices/copy final karein (abhi placeholder hain).
- GitHub Pages deploy ke baad site URL kholkar form submit karke test karein.
- WhatsApp Business profile par **Banwao** naam, 1-month line aur "message only" note set karein.

---

Banwao — sirf websites. Aur kuch nahi.
