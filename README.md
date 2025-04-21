# 🩺 Medicare PRO – Sistem digital pentru cabinete medicale individuale

**Medicare PRO** este o aplicație web modernă, construită cu React și Node.js, care permite gestionarea fișelor medicale, programărilor și documentelor pacienților într-un mod digital, sigur și intuitiv.

Proiectul este structurat în două componente:

- `medicare-pro-frontend` – interfața utilizatorului (React)
- `medicare-pro-backend` – API REST (Express + MongoDB)

---

## 🚀 Funcționalități principale

🔐 **Autentificare & Roluri**

- Înregistrare / login securizat cu JWT
- Roluri: `doctor` și `pacient`
- Acces diferențiat la funcționalități în funcție de rol

🧍‍♂️ **Fișe medicale**

- Creare / editare fișă pacient
- Informații: grupă sangvină, greutate, înălțime, alergii, afecțiuni cronice, medicație, observații

📄 **Documente medicale**

- Upload / download / ștergere fișiere PDF (ex. rețete, bilete de trimitere)
- Salvare în MongoDB folosind GridFS
- Descărcare în orice moment

📅 **Programări (în dezvoltare)**

- Interval de 30 de minute între 9:00–17:00
- Sloturile ocupate devin indisponibile pentru ceilalți pacienți
- Calendar interactiv pentru alegerea orei

---

## 🧰 Tehnologii utilizate

| ------------- |
| React + Vite |
| Express.js |
| MongoDB Atlas |
| Mongoose |
