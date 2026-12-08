# Banwao — website studio landing page

Ek conversion-focused landing page + project brief form, sirf website banwane walon ke liye.

- **Koi build step nahi** — plain HTML, CSS, JavaScript.
- **Mobile-first** design, fast load, SEO basics.
- **3-step brief form** — project type, features, budget, timeline, contact.
- **Brief delivery** — WhatsApp / email par prefilled message, ya optional Formspree endpoint se automatic email.
- **Config ek hi file me** — `config.js`.

---

## 1. Kaise chalayein (local preview)

Folder ke andar terminal kholein:

```bash
python3 -m http.server 8000
```

Phir browser me kholen: **http://localhost:8000**

> Direct `index.html` double-click bhi kaam karega, lekin local server se test karna behtar hai.

---

## 2. 2-minute setup (zaroori)

`config.js` kholein aur apni details bharein:

```js
window.BANWAO_CONFIG = {
  whatsapp: "919876543210", // country code + number, no + or spaces
  email: "hello@aapka-domain.com",
  instagram: "https://instagram.com/aapka-page",
  formEndpoint: "" // optional — neeche dekhein
};
```

- WhatsApp number **country code ke saath** daalein, jaise India ke liye `919876543210`.
- Jab tak WhatsApp/email khali hain, form ke success screen par setup note dikhega aur direct contact links hidden rahenge. Ye jaan-boojh kar hai taaki galti se leads kahin aur na jaayein.
- `instagram` optional hai; khali chhodne par footer se hide ho jayega.

### Optional: automatic email leads (Formspree)

Agar aap chahte hain ki form submit hote hi brief aapke email par aa jaye:

1. [formspree.io](https://formspree.io) par free account banayein.
2. Ek form create karein; endpoint copy karein (jaise `https://formspree.io/f/abcdwxyz`).
3. `config.js` me `formEndpoint` me paste karein.

Ab submit hone par brief JSON format me aapke Formspree dashboard/email par aayega. Endpoint fail hone par site automatically WhatsApp/email fallback dikhati hai.

---

## 3. Form ka flow

1. **Step 1** — project type + description.
2. **Step 2** — features, budget, timeline.
3. **Step 3** — naam, WhatsApp, email (optional), contact preference, consent.
4. Submit ke baad:
   - **WhatsApp configured** → "WhatsApp par bhejein" button, poora brief prefilled.
   - **Email configured** → "Email par bhejein" button, poora brief prefilled.
   - **Formspree configured** → brief automatically POST hota hai.
   - **Kuch bhi configured nahi** → brief copy/download hota hai + setup note.

Brief visitor ke device par `localStorage` me bhi save hota hai (last 20), backup ke liye. Ye aapke paas nahi aata — delivery ke liye WhatsApp/email/Formspree hi use karein.

---

## 4. Deploy (free options)

### Netlify Drop (sabse aasan)
1. [app.netlify.com/drop](https://app.netlify.com/drop) kholein.
2. Poore `banwao` folder ko drag-and-drop karein.
3. Site live. Custom domain baad me add kar sakte hain.

### Vercel
1. Folder ko GitHub par push karein.
2. [vercel.com](https://vercel.com) par import karein.
3. Framework: **Other**, build command khali, output directory `.`.

### GitHub Pages (recommended)
1. GitHub par naya repo banayein (jaise `banwao`), public rakhein.
2. Is folder ki files repo ke root me push karein.
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder: `/ (root)` → Save.
4. 1–2 minute me site live: `https://<username>.github.io/banwao/`

> Site ke saare paths relative hain, isliye project subpath par bhi sahi chalegi. Repo ka naam `username.github.io` rakhein toh site root par milegi.

### Apna domain
- Domain kharidein (Namecheap, GoDaddy, Cloudflare, etc.).
- Hosting ke dashboard me custom domain add karein.
- `og:image` ka path production me absolute URL karein, jaise:
  `https://aapka-domain.com/assets/og.png` (social preview ke liye).

---

## 5. Customize

| Kya badalna hai | Kahan |
| --- | --- |
| WhatsApp / email / Instagram | `config.js` |
| Prices, services, FAQ, copy | `index.html` |
| Colors, fonts, spacing | `styles.css` (`:root` variables) |
| Form fields / options | `index.html` + `script.js` |
| Brand name | `index.html` (header, footer, title) |
| SEO title/description | `index.html` ke `<head>` me |
| Social share image | `assets/og.png` (replace karein) |

**Colors** `styles.css` ke top par hain:

```css
--paper: #f4efe4;
--ink: #161a14;
--orange: #f2542d;
--lime: #d8f27a;
--green: #1d4a36;
```

---

## 6. Files

```
banwao/
├── index.html          # poora page + form
├── styles.css          # design system + responsive CSS
├── script.js           # nav, reveal, form validation, delivery
├── config.js           # aapki contact details (yahi edit karein)
├── assets/
│   ├── favicon.svg
│   └── og.png          # social share preview
├── tools/
│   └── og-card.html    # og.png generate karne ka source
├── .nojekyll           # GitHub Pages ke liye
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## 7. Test checklist

- [ ] `config.js` me apna WhatsApp/email daala.
- [ ] Mobile par form 3 steps me chalta hai.
- [ ] Bina required field ke Next dabane par error dikhta hai.
- [ ] Submit ke baad WhatsApp/email button sahi number/address kholta hai.
- [ ] WhatsApp message me project details sahi aati hain.
- [ ] Footer ke contact links update hue hain.
- [ ] `#brief` par "Project shuru karein" scroll karta hai.
- [ ] GitHub Pages live hone ke baad `og:image` ka absolute URL set hai.

---

## 8. Privacy note

Form visitor ki details sirf project inquiry ke liye collect karta hai. Agar aap analytics ya Formspree add karte hain, apni privacy policy link footer me add karna behtar hoga. Abhi site koi third-party tracking script load nahi karti.

## 9. Live karne se pehle

- `config.js` me **asli WhatsApp number aur email** bharein.
- `index.html` me prices/copy final karein (abhi placeholder hain).
- GitHub Pages deploy ke baad site URL kholkar form submit karke test karein.

---

Banwao — sirf websites. Aur kuch nahi.
