/*
  ╔══════════════════════════════════════════════════════════╗
  ║        HÔTEL PALME BEACH TOZEUR — server.js              ║
  ║        Serveur principal Node.js + Express               ║
  ╚══════════════════════════════════════════════════════════╝
*/

const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const path       = require('path');
const db         = require('./database');

const app  = express();
const PORT = 3000;

// ── CONFIGURATION ────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Sert les fichiers HTML/CSS/images du frontend[cite: 8]
app.use(express.static(path.join(__dirname, '../')));

// Routes directes vers les pages HTML[cite: 8]
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});
app.get('/reservation.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../reservation.html'));
});
app.get('/contact.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../contact.html'));
});
app.get('/chambres.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../chambres.html'));
});
app.get('/services.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../services.html'));
});
app.get('/admin.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin.html'));
});

// ════════════════════════════════════════
// ROUTE 1 — RÉSERVATION[cite: 8]
// ════════════════════════════════════════
app.post('/api/reservation', (req, res) => {
  const {
    checkin, checkout, chambre, adults, children,
    pension, civility, firstname, lastname,
    email, phone, country, message
  } = req.body;

  if (!checkin || !checkout || !firstname || !lastname || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Veuillez remplir tous les champs obligatoires.'
    });
  }

  const nuits = Math.round(
    (new Date(checkout) - new Date(checkin)) / 86400000
  );

  if (nuits <= 0) {
    return res.status(400).json({
      success: false,
      message: 'La date de départ doit être après la date d\'arrivée.'
    });
  }

  const prix = { oasis: 120, desert: 280, royal: 580 };
  const prixTotal = (prix[chambre] || 120) * nuits;

  const sql = `
    INSERT INTO reservations
    (checkin, checkout, nuits, chambre, adults, children, pension,
     civility, firstname, lastname, email, phone, country, message,
     prix_total, statut, date_creation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente', datetime('now'))
  `;

  db.run(sql, [
    checkin, checkout, nuits, chambre || 'oasis',
    adults || 2, children || 0, pension || 'bb',
    civility || 'm', firstname, lastname,
    email, phone, country || 'TN', message || '', prixTotal
  ], function(err) {
    if (err) {
      console.error('❌ Erreur réservation:', err);
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }

    const reference = `PBT-${String(this.lastID).padStart(5, '0')}`;
    console.log(`✅ Réservation ${reference} — ${firstname} ${lastname}`);

    res.status(201).json({
      success: true,
      message: 'Réservation enregistrée avec succès !',
      data: { id: this.lastID, reference, firstname, lastname, email, chambre, checkin, checkout, nuits, prixTotal }
    });
  });
});

// ════════════════════════════════════════
// ROUTE 2 — CONTACT[cite: 8]
// ════════════════════════════════════════
app.post('/api/contact', (req, res) => {
  const { firstname, lastname, email, phone, subject, message } = req.body;

  if (!firstname || !lastname || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: 'Veuillez remplir tous les champs obligatoires.'
    });
  }

  const sql = `
    INSERT INTO contacts
    (firstname, lastname, email, phone, subject, message, statut, date_creation)
    VALUES (?, ?, ?, ?, ?, ?, 'nouveau', datetime('now'))
  `;

  db.run(sql, [firstname, lastname, email, phone || '', subject, message], function(err) {
    if (err) {
      console.error('❌ Erreur contact:', err);
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
    console.log(`✅ Message contact #${this.lastID} — ${firstname} ${lastname}`);
    res.status(201).json({ success: true, message: 'Message envoyé ! Réponse sous 24h.' });
  });
});

// ════════════════════════════════════════
// ROUTE 3 — NEWSLETTER[cite: 8]
// ════════════════════════════════════════
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email requis.' });
  }

  db.run(
    `INSERT OR IGNORE INTO newsletter (email, date_inscription) VALUES (?, datetime('now'))`,
    [email],
    function(err) {
      if (err) return res.status(500).json({ success: false, message: 'Erreur serveur.' });
      res.status(201).json({ success: true, message: 'Inscription réussie !' });
    }
  );
});

// ════════════════════════════════════════
// ROUTES ADMIN — Consulter les données[cite: 8]
// ════════════════════════════════════════
app.get('/api/admin/reservations', (req, res) => {
  db.all('SELECT * FROM reservations ORDER BY date_creation DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows, total: rows.length });
  });
});

app.get('/api/admin/contacts', (req, res) => {
  db.all('SELECT * FROM contacts ORDER BY date_creation DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows, total: rows.length });
  });
});

app.get('/api/admin/stats', (req, res) => {
  db.get('SELECT COUNT(*) as total, SUM(prix_total) as ca FROM reservations', [], (err, r1) => {
    db.get('SELECT COUNT(*) as total FROM contacts', [], (err2, r2) => {
      db.get('SELECT COUNT(*) as total FROM newsletter', [], (err3, r3) => {
        res.json({
          success: true,
          data: {
            reservations:    r1 ? r1.total : 0,
            chiffreAffaires: r1 ? r1.ca || 0 : 0,
            contacts:        r2 ? r2.total : 0,
            newsletter:      r3 ? r3.total : 0
          }
        });
      });
    });
  });
});
const nodemailer = require('nodemailer');

// إعداد خادم البريد الإلكتروني
const transporter = nodemailer.createTransport({
    service: 'gmail', // أو يمكنك تغييرها حسب مزود خدمة استضافة الإيميل الخاص بالبورد (مثل SMTP خاص بالاستضافة)
    auth: {
        user: 'your-email@gmail.com',         // البريد الذي يرسل الإشعار (بريدك المرسل)
        pass: 'your-email-app-password'     // كلمة مرور التطبيق (App Password)
    }
});

// مسار استقبال الحجوزات وإرسال الإشعار للبريد المطلوب
app.post('/api/reservations', (req, res) => {
    const { firstname, lastname, email, phone, chambre, checkin, checkout, prix_total } = req.body;

    const query = `INSERT INTO reservations (firstname, lastname, email, phone, chambre, checkin, checkout, prix_total, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`;
    
    db.run(query, [firstname, lastname, email, phone, chambre, checkin, checkout, prix_total], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // تفاصيل البريد المرسل إلى contact@palmebeachtozeur.tn
        const mailOptions = {
            from: 'your-email@gmail.com',
            to: 'contact@palmebeachtozeur.tn', // البريد المستهدف لتلقي الطلبات
            subject: `🛎️ حجز جديد في فندق Palme Beach Tozeur بواسطة ${firstname} ${lastname}`,
            text: `تم استلام طلب حجز جديد على الموقع بنجاح!

تفاصيل الحجز:
- اسم العميل: ${firstname} ${lastname}
- الهاتف: ${phone}
- البريد الإلكتروني للعميل: ${email}
- الغرفة المحجوزة: ${chambre}
- فترة الإقامة: من ${checkin} إلى ${checkout}
- المبلغ الإجمالي: ${prix_total} TND

تم حفظ هذا الحجز تلقائياً في النظام.`
        };

        // إرسال الإشعار بريدياً
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("خطأ في إرسال البريد:", error);
            } else {
                console.log("تم إرسال تفاصيل الحجز بنجاح إلى contact@palmebeachtozeur.tn");
            }
        });

        res.json({ success: true, message: 'تم الحجز بنجاح وإرسال الإشعار للبريد الرسمي', id: this.lastID });
    });
});

// ── DÉMARRAGE[cite: 8] ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n🌴 ═══════════════════════════════════════ 🌴');
  console.log('   HÔTEL PALME BEACH TOZEUR — Backend actif');
  console.log(`   → http://localhost:${PORT}`);
  console.log('🌴 ═══════════════════════════════════════ 🌴\n');
});