const API_URL = 'http://localhost:3000/api';

// ── نموذج الحجز ──────────────────────────────────────────────
const reservationForm = document.getElementById('reservationForm');
if (reservationForm) {
  reservationForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const submitBtn = document.getElementById('submitBtn');
    if(submitBtn) {
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
      submitBtn.disabled = true;
    }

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
      const reponse = await fetch(`${API_URL}/reservation`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(donnees)
      });
      const resultat = await reponse.json();

      if (resultat.success) {
        reservationForm.hidden = true;
        const successMsg = document.getElementById('successMessage');
        if (successMsg) {
          successMsg.hidden = false;
          successMsg.innerHTML = `
            <div class="success-icon"><i class="fas fa-check-circle"></i></div>
            <h3>Réservation confirmée !</h3>
            <p>Votre référence : <strong>${resultat.data.reference}</strong></p>
            <p>Un e-mail de confirmation sera envoyé à <strong>${resultat.data.email}</strong></p>
            <p>Chambre : <strong>${resultat.data.chambre}</strong> — ${resultat.data.nuits} nuit(s) — Total : <strong>${resultat.data.prixTotal} TND</strong></p>
            <a href="index.html" class="btn btn-primary" style="margin-top:20px">Retour à l'accueil</a>
          `;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('❌ ' + resultat.message);
        if(submitBtn) { submitBtn.innerHTML = 'Confirmer ma réservation'; submitBtn.disabled = false; }
      }
    } catch (erreur) {
      alert('❌ Impossible de contacter le serveur.');
      if(submitBtn) { submitBtn.innerHTML = 'Confirmer ma réservation'; submitBtn.disabled = false; }
    }
  });
}

