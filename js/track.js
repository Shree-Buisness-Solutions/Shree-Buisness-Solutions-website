/* Sends lead actions to Google Analytics through the Google tag in <head>.
   Never send names, phone numbers or message text here: Google's terms forbid it. */
(() => {
  const OUR_WA = '919982155510';
  const send = (name, params) => { if (typeof window.gtag === 'function') window.gtag('event', name, { page_path: location.pathname, ...params }); };
  const place = (el) => (el.closest('.wa-fab') ? 'floating button' : el.closest('header, .mnav') ? 'header' : el.closest('footer') ? 'footer' : el.closest('#contact') ? 'contact section' : el.closest('#article') ? 'article' : 'page');

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]'); if (!a) return;
    const h = a.href, link_place = place(a);
    if (h.startsWith('tel:')) send('phone_click', { link_place });
    else if (h.startsWith('mailto:')) send('email_click', { link_place });
    else if (h.startsWith('https://wa.me/' + OUR_WA)) send('whatsapp_click', { link_place });
    else if (h.startsWith('https://maps.google.com/')) send('directions_click', { link_place });
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'waForm') return;
    const service = document.querySelector('#needChips [aria-pressed="true"]')?.textContent || '';
    const typed = document.querySelector('#fCity')?.value.trim() || '';
    // Only pass on something that looks like a place name, never digits or an email address.
    const enquiry_city = /^[\p{L}\p{M} .'-]{2,40}$/u.test(typed) ? typed : 'not given';
    send('enquiry_form_submit', { service, enquiry_city });
  }, true);
})();
