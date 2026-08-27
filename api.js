/*
  ╔══════════════════════════════════════════════════════════╗
  ║   api.js — Connecte le frontend HTML au backend          ║
  ║   Ajoute ce fichier dans ton dossier frontend            ║
  ║   et lie-le dans reservation.html et contact.html        ║
  ╚══════════════════════════════════════════════════════════╝

  COMMENT L'UTILISER ?
  ─────────────────────
  Dans reservation.html, avant </body> :
  <script src="api.js"></script>

  Dans contact.html, avant </body> :
  <script src="api.js"></script>
*/

// URL du serveur backend
const API_URL = 'http://localhost:3000/api';

// ════════════════════════════════════════════════
// FORMULAIRE DE RÉSERVATION — reservation.html
// ════════════════════════════════════════════════
const reservationForm = document.getElementById('reservationForm');

if (reservationForm) {
  reservationForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Récupère le bouton pour afficher "Chargement..."
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
    submitBtn.disabled = true;

    // Validation des champs obligatoires
    const champs = [
      { id: 'res-checkin',   erreur: 'checkin-error',   msg: 'Veuillez choisir une date d\'arrivée.' },
      { id: 'res-checkout',  erreur: 'checkout-error',  msg: 'Veuillez choisir une date de départ.' },
      { id: 'res-firstname', erreur: 'firstname-error', msg: 'Veuillez entrer votre prénom.' },
      { id: 'res-lastname',  erreur: 'lastname-error',  msg: 'Veuillez entrer votre nom.' },
      { id: 'res-email',     erreur: 'email-error',     msg: 'Veuillez entrer votre e-mail.' },
      { id: 'res-phone',     erreur: 'phone-error',     msg: 'Veuillez entrer votre téléphone.' },
    ];

    let valide = true;
    champs.forEach(c => {
      const input  = document.getElementById(c.id);
      const errDiv = document.getElementById(c.erreur);
      if (input && !input.value.trim()) {
        if (errDiv) errDiv.textContent = c.msg;
        input.classList.add('input-error');
        valide = false;
      } else {
        if (errDiv) errDiv.textContent = '';
        if (input) input.classList.remove('input-error');
      }
    });

    // Vérification des conditions générales
    const terms    = document.getElementById('res-terms');
    const termsErr = document.getElementById('terms-error');
    if (terms && !terms.checked) {
      if (termsErr) termsErr.textContent = 'Veuillez accepter les conditions générales.';
      valide = false;
    } else {
      if (termsErr) termsErr.textContent = '';
    }

    if (!valide) {
      submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirmer ma réservation';
      submitBtn.disabled = false;
      return;
    }

    // Collecte toutes les données du formulaire
    const donnees = {
      checkin:   document.getElementById('res-checkin')?.value,
      checkout:  document.getElementById('res-checkout')?.value,
      chambre:   document.getElementById('res-room')?.value,
      adults:    document.getElementById('res-adults')?.value,
      children:  document.getElementById('res-children')?.value,
      pension:   document.getElementById('res-pension')?.value,
      civility:  document.getElementById('res-civility')?.value,
      firstname: document.getElementById('res-firstname')?.value,
      lastname:  document.getElementById('res-lastname')?.value,
      email:     document.getElementById('res-email')?.value,
      phone:     document.getElementById('res-phone')?.value,
      country:   document.getElementById('res-country')?.value,
      message:   document.getElementById('res-message')?.value,
    };

    try {
      // Envoie les données au serveur backend
      const reponse = await fetch(`${API_URL}/reservation`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(donnees)
      });

      const resultat = await reponse.json();

      if (resultat.success) {
        // Affiche le message de succès avec la référence
        reservationForm.hidden = true;
        const successMsg = document.getElementById('successMessage');
        if (successMsg) {
          successMsg.hidden = false;
          successMsg.innerHTML = `
            <div class="success-icon"><i class="fas fa-check-circle"></i></div>
            <h3>Réservation confirmée !</h3>
            <p>Votre référence : <strong>${resultat.data.reference}</strong></p>
            <p>Un e-mail de confirmation sera envoyé à <strong>${resultat.data.email}</strong></p>
            <p>Chambre : <strong>${resultat.data.chambre}</strong> —
               ${resultat.data.nuits} nuit(s) —
               Total : <strong>${resultat.data.prixTotal} TND</strong></p>
            <a href="index.html" class="btn btn-primary" style="margin-top:20px">
              Retour à l'accueil
            </a>
          `;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('❌ ' + resultat.message);
        submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirmer ma réservation';
        submitBtn.disabled = false;
      }

    } catch (erreur) {
      console.error('Erreur réseau:', erreur);
      alert('❌ Impossible de contacter le serveur. Vérifiez que le backend est lancé.');
      submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirmer ma réservation';
      submitBtn.disabled = false;
    }
  });
}

// ════════════════════════════════════════════════
// FORMULAIRE DE CONTACT — contact.html
// ════════════════════════════════════════════════
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi...';
    submitBtn.disabled = true;

    // Validation
    const champs = [
      { id: 'ct-firstname', erreur: 'ct-firstname-error', msg: 'Veuillez entrer votre prénom.' },
      { id: 'ct-lastname',  erreur: 'ct-lastname-error',  msg: 'Veuillez entrer votre nom.' },
      { id: 'ct-email',     erreur: 'ct-email-error',     msg: 'Veuillez entrer votre e-mail.' },
      { id: 'ct-subject',   erreur: 'ct-subject-error',   msg: 'Veuillez choisir un sujet.' },
      { id: 'ct-message',   erreur: 'ct-message-error',   msg: 'Veuillez écrire votre message.' },
    ];

    let valide = true;
    champs.forEach(c => {
      const input  = document.getElementById(c.id);
      const errDiv = document.getElementById(c.erreur);
      if (input && !input.value.trim()) {
        if (errDiv) errDiv.textContent = c.msg;
        input.classList.add('input-error');
        valide = false;
      } else {
        if (errDiv) errDiv.textContent = '';
        if (input) input.classList.remove('input-error');
      }
    });

    const rgpd    = document.getElementById('ct-rgpd');
    const rgpdErr = document.getElementById('ct-rgpd-error');
    if (rgpd && !rgpd.checked) {
      if (rgpdErr) rgpdErr.textContent = 'Veuillez accepter la politique de confidentialité.';
      valide = false;
    } else {
      if (rgpdErr) rgpdErr.textContent = '';
    }

    if (!valide) {
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Envoyer mon message';
      submitBtn.disabled = false;
      return;
    }

    const donnees = {
      firstname: document.getElementById('ct-firstname')?.value,
      lastname:  document.getElementById('ct-lastname')?.value,
      email:     document.getElementById('ct-email')?.value,
      phone:     document.getElementById('ct-phone')?.value,
      subject:   document.getElementById('ct-subject')?.value,
      message:   document.getElementById('ct-message')?.value,
    };

    try {
      const reponse  = await fetch(`${API_URL}/contact`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(donnees)
      });

      const resultat = await reponse.json();

      if (resultat.success) {
        contactForm.hidden = true;
        const successMsg = document.getElementById('ctSuccessMessage');
        if (successMsg) successMsg.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('❌ ' + resultat.message);
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Envoyer mon message';
        submitBtn.disabled = false;
      }

    } catch (erreur) {
      alert('❌ Impossible de contacter le serveur.');
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Envoyer mon message';
      submitBtn.disabled = false;
    }
  });
}

// ════════════════════════════════════════════════
// NEWSLETTER — footer (toutes les pages)
// ════════════════════════════════════════════════
const newsletterForms = document.querySelectorAll('.newsletter-form');

newsletterForms.forEach(form => {
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const emailInput = this.querySelector('input[type="email"]');
    const btn        = this.querySelector('button[type="submit"]');

    if (!emailInput || !emailInput.value) return;

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    btn.disabled = true;

    try {
      const reponse = await fetch(`${API_URL}/newsletter`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: emailInput.value })
      });

      const resultat = await reponse.json();

      if (resultat.success) {
        btn.innerHTML = '<i class="fas fa-check"></i>';
        emailInput.value = '';
        emailInput.placeholder = 'Inscription réussie !';
      } else {
        btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        btn.disabled = false;
      }

    } catch (err) {
      btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
      btn.disabled = false;
    }
  });
});
