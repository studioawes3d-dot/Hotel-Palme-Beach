/*
  ╔══════════════════════════════════════════════════════════╗
  ║        HÔTEL PALME BEACH TOZEUR — database.js            ║
  ║        Création et configuration de la base de données   ║
  ╚══════════════════════════════════════════════════════════╝

  QU'EST-CE QUE SQLite ?
  ─────────────────────
  SQLite = une base de données stockée dans UN seul fichier
  hotel.db sur ton ordinateur. Parfait pour débuter !
  Pas besoin d'installer MySQL ou PostgreSQL.
*/

const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

// Chemin vers le fichier de base de données
const DB_PATH = path.join(__dirname, 'hotel.db');

// Créer/ouvrir la base de données
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Erreur ouverture base de données:', err);
  } else {
    console.log('✅ Base de données connectée → hotel.db');
    creerTables();
  }
});

// ── CRÉER LES TABLES ─────────────────────────────────────────
function creerTables() {

  // TABLE 1 : RÉSERVATIONS
  // Stocke toutes les réservations du site
  db.run(`
    CREATE TABLE IF NOT EXISTS reservations (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      reference      TEXT,
      checkin        TEXT NOT NULL,
      checkout       TEXT NOT NULL,
      nuits          INTEGER,
      chambre        TEXT,
      adults         INTEGER DEFAULT 2,
      children       INTEGER DEFAULT 0,
      pension        TEXT DEFAULT 'bb',
      civility       TEXT,
      firstname      TEXT NOT NULL,
      lastname       TEXT NOT NULL,
      email          TEXT NOT NULL,
      phone          TEXT,
      country        TEXT DEFAULT 'TN',
      message        TEXT,
      prix_total     REAL,
      statut         TEXT DEFAULT 'en_attente',
      date_creation  TEXT
    )
  `, (err) => {
    if (!err) console.log('✅ Table "reservations" prête');
  });

  // TABLE 2 : MESSAGES DE CONTACT
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      firstname      TEXT NOT NULL,
      lastname       TEXT NOT NULL,
      email          TEXT NOT NULL,
      phone          TEXT,
      subject        TEXT,
      message        TEXT NOT NULL,
      statut         TEXT DEFAULT 'nouveau',
      date_creation  TEXT
    )
  `, (err) => {
    if (!err) console.log('✅ Table "contacts" prête');
  });

  // TABLE 3 : NEWSLETTER
  db.run(`
    CREATE TABLE IF NOT EXISTS newsletter (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      email             TEXT UNIQUE NOT NULL,
      date_inscription  TEXT
    )
  `, (err) => {
    if (!err) console.log('✅ Table "newsletter" prête');
  });
}

module.exports = db;
