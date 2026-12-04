(() => {
  const form = document.getElementById('quote2-form');
  const track = (eventName, parameters = {}) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, parameters);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...parameters });
    }
  };
  let formStarted = false;
  const trackFormStart = () => {
    if (formStarted) return;
    formStarted = true;
    track('quote_form_started', { page_location: window.location.href, form_variant: 'quote2' });
  };
  form.addEventListener('focusin', trackFormStart, { once: true });
  const files = document.getElementById('quote2-files');
  const list = document.getElementById('quote2-file-list');
  const status = document.getElementById('quote2-status');
  const imageDialog = document.getElementById('quote2-image-dialog');
  const dialogImage = document.getElementById('quote2-dialog-image');
  const imageCaption = document.getElementById('quote2-image-caption');
  const maxFiles = 5;

  document.querySelectorAll('.quote2-diagram').forEach(button => {
    button.addEventListener('click', () => {
      dialogImage.src = button.dataset.image;
      dialogImage.alt = button.dataset.caption;
      imageCaption.textContent = button.dataset.caption;
      imageDialog.showModal();
    });
  });
  document.getElementById('quote2-dialog-close').addEventListener('click', () => imageDialog.close());
  imageDialog.addEventListener('click', event => { if (event.target === imageDialog) imageDialog.close(); });

  files.addEventListener('change', () => {
    list.replaceChildren();
    [...files.files].slice(0, maxFiles).forEach(file => {
      const item = document.createElement('li');
      item.textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB`;
      list.append(item);
    });
    if (files.files.length > maxFiles) {
      status.hidden = false;
      status.textContent = 'Please choose no more than 5 files.';
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    status.hidden = true;
    status.classList.remove('success');
    if (!form.reportValidity()) return;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Sending Request…';
    try {
      const response = await fetch('contact.php', { method: 'POST', body: new FormData(form) });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.message || 'Unable to send your quote request.');
      track('quote_submitted', { page_location: window.location.href, form_variant: 'quote2' });
      status.textContent = 'Thank you! Your quote request has been received.';
      status.classList.add('success');
      status.hidden = false;
      form.reset();
      list.replaceChildren();
      window.setTimeout(() => {
        window.location.assign('quote-thank-you.html?form=quote2');
      }, 350);
    } catch (error) {
      track('quote_submission_error', {
        page_location: window.location.href,
        form_variant: 'quote2',
        error_message: error.message || 'unknown_error'
      });
      status.textContent = error.message || 'We could not send your request. Please try again.';
      status.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = 'Submit Quote Request';
      status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  const hamburger = document.getElementById('hamburger-button');
  const menu = document.getElementById('mobile-menu');
  const setMenu = open => { menu.hidden = !open; menu.inert = !open; menu.classList.toggle('open', open); hamburger.classList.toggle('active', open); hamburger.setAttribute('aria-expanded', String(open)); hamburger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu'); };
  setMenu(false);
  hamburger.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
})();
