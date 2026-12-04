/* Krayou – "Get the Brand Deck": email registration + success / failure popups
   Include in BOTH mobile.html and desktop.html right before </body>:
   <script src="brand-register.js" defer></script>
   Popup styles + markup are injected by this file – no other HTML/CSS changes needed. */
(function () {
  var API_URL  = 'https://prod-ds-api.asort.com/api/v1/d/krayou/register';
  var API_AUTH = 'ZXBsOmltQDEyMyM=';
  var CONTACT  = 'partners@krayou.com';

  /* ---------- styles ---------- */
  var css = '\
.kr-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(22,24,17,.5);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .2s ease;overflow-y:auto}\
.kr-overlay.kr-open{opacity:1;pointer-events:auto}\
.kr-frame{width:100%;max-width:520px;margin:auto;padding:10px;border-radius:32px;background:#F5F2EE;transform:translateY(14px) scale(.97);transition:transform .25s cubic-bezier(.2,.8,.2,1)}\
.kr-overlay.kr-open .kr-frame{transform:none}\
.kr-modal{position:relative;background:#fff;border-radius:26px;padding:44px 24px 22px;text-align:center;font-family:"Plus Jakarta Sans",Arial,Helvetica,sans-serif;color:#161811}\
.kr-x{position:absolute;right:14px;top:14px;width:36px;height:36px;border:0;background:transparent;cursor:pointer;color:#6b6b66;border-radius:50%;display:flex;align-items:center;justify-content:center}\
.kr-x:hover{background:#F5F2EE}\
.kr-x svg{width:22px;height:22px}\
.kr-icon{width:68px;height:68px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center}\
.kr-icon svg{width:34px;height:34px}\
.kr-ok .kr-icon{background:#EDF0E2;color:#556B2F}\
.kr-fail .kr-icon{background:#FBE9E7;color:#b91c1c}\
.kr-title{margin:0 0 14px;font-size:28px;line-height:1.2;font-weight:700;color:#161811}\
.kr-sub{margin:0 0 10px;font-size:18px;line-height:1.35;font-weight:600;color:#D9722F}\
.kr-fail .kr-sub{color:#b91c1c}\
.kr-text{margin:0 0 20px;font-size:14.5px;line-height:1.55;color:#6b6b66}\
.kr-card{text-align:left;background:#F5F2EE;border-radius:18px;padding:14px 18px;margin:0 0 14px}\
.kr-card small{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b6b66;margin-bottom:6px}\
.kr-card div{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:500;color:#161811;word-break:break-all}\
.kr-card svg{flex:none;width:20px;height:20px}\
.kr-ok .kr-card svg{color:#556B2F}.kr-fail .kr-card svg{color:#b91c1c}\
.kr-btn{display:block;width:100%;border:0;cursor:pointer;border-radius:999px;padding:18px 16px;font:700 17px "Plus Jakarta Sans",Arial,sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#fff;background:#DB7234;transition:background .15s ease,transform .1s ease}\
.kr-btn:hover{background:#c5622a}.kr-btn:active{transform:scale(.99)}\
.kr-foot{margin:14px 0 0;font-size:13px;line-height:1.5;color:#6b6b66}\
.kr-foot a{color:#D9722F;font-weight:600;text-decoration:none}\
@media(max-width:480px){.kr-frame{border-radius:26px;padding:8px}.kr-modal{border-radius:20px;padding:40px 18px 18px}.kr-title{font-size:24px}.kr-sub{font-size:16px}.kr-card div{font-size:16px}.kr-btn{padding:15px;font-size:15px}}\
';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- icons ---------- */
  var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON_MAIL_OK  = '<svg viewBox="0 0 24 24" ' + S + '><path d="M21 12.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8"/><path d="M3 7l9 6 9-6"/><path d="M16 19l2 2 4-4"/></svg>';
  var ICON_MAIL_ERR = '<svg viewBox="0 0 24 24" ' + S + '><path d="M21 12.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8"/><path d="M3 7l9 6 9-6"/><path d="M16.5 16.5l5 5M21.5 16.5l-5 5"/></svg>';
  var ICON_MAIL_SM  = '<svg viewBox="0 0 24 24" ' + S + '><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var ICON_CLOSE    = '<svg viewBox="0 0 24 24" ' + S + '><path d="M18 6L6 18M6 6l12 12"/></svg>';

  /* ---------- markup ---------- */
  var overlay = document.createElement('div');
  overlay.className = 'kr-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML =
    '<div class="kr-frame"><div class="kr-modal">' +
      '<button class="kr-x" type="button" aria-label="Close">' + ICON_CLOSE + '</button>' +
      '<div class="kr-icon"></div>' +
      '<h3 class="kr-title"></h3>' +
      '<p class="kr-sub"></p>' +
      '<p class="kr-text"></p>' +
      '<div class="kr-card"><small></small><div>' + ICON_MAIL_SM + '<span class="kr-email"></span></div></div>' +
      '<button class="kr-btn" type="button"></button>' +
      '<p class="kr-foot"></p>' +
    '</div></div>';
  document.body.appendChild(overlay);

  var modal   = overlay.querySelector('.kr-modal');
  var q = function (s) { return overlay.querySelector(s); };
  var elIcon = q('.kr-icon'), elTitle = q('.kr-title'), elSub = q('.kr-sub'), elText = q('.kr-text'),
      elLabel = q('.kr-card small'), elEmail = q('.kr-email'), elBtn = q('.kr-btn'), elFoot = q('.kr-foot');
  var lastFocus = null;

  function open(type, c) {
    lastFocus = document.activeElement;
    modal.className = 'kr-modal ' + (type === 'ok' ? 'kr-ok' : 'kr-fail');
    elIcon.innerHTML = type === 'ok' ? ICON_MAIL_OK : ICON_MAIL_ERR;
    elTitle.textContent = c.title;
    elSub.textContent = c.sub;
    elText.textContent = c.text;
    elLabel.textContent = c.label;
    elEmail.textContent = c.email;
    elBtn.textContent = c.button;
    elFoot.innerHTML = c.foot;
    overlay.classList.add('kr-open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { elBtn.focus(); }, 50);
  }
  function close() {
    overlay.classList.remove('kr-open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  elBtn.addEventListener('click', close);
  q('.kr-x').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  function showSuccess(email) {
    open('ok', {
      title: "You're all set!",
      sub: 'The Krayou Brand Deck is on its way.',
      text: "We've received your request. Check your inbox for an email with the Krayou Brand Deck.",
      label: 'Sent to',
      email: email,
      button: 'Got it',
      foot: "Can't find the email? Please check your spam or promotions folder."
    });
  }
  function showFail(email, reason) {
    open('fail', {
      title: 'Something went wrong',
      sub: "We couldn't send the Krayou Brand Deck.",
      text: (reason ? reason + ' ' : '') + 'Please check your email address and try again.',
      label: 'Submitted email',
      email: email,
      button: 'Try again',
      foot: 'Still stuck? Write to us at <a href="mailto:' + CONTACT + '">' + CONTACT + '</a>'
    });
  }

  /* ---------- form handling ---------- */
  function onSubmit(e) {
    e.preventDefault();
    var form  = e.currentTarget;
    var input = form.querySelector('input[type="email"]');
    var btn   = form.querySelector('button[type="submit"]');
    var label = btn && btn.querySelector('span');
    var email = (input.value || '').trim();
    if (!email || btn.disabled) return;

    var original = label ? label.textContent : '';
    btn.disabled = true;
    btn.style.opacity = '.7';
    if (label) label.textContent = 'Sending\u2026';
    function reset() {
      btn.disabled = false;
      btn.style.opacity = '';
      if (label) label.textContent = original;
    }

    fetch(API_URL, {
      method: 'POST',
      headers: { 'Authorization': API_AUTH, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (r) {
        if (r.ok && (!r.data.status || r.data.status === 200)) {
          input.value = '';
          reset();
          showSuccess(email);
        } else {
          throw new Error(r.data.message || '');
        }
      })
      .catch(function (err) {
        reset();
        showFail(email, err.message === 'Failed to fetch' ? 'Network error.' : err.message);
      });
  }

  document.querySelectorAll('form').forEach(function (f) {
    if (f.querySelector('input[type="email"]')) f.addEventListener('submit', onSubmit);
  });
})();

// /* Krayou – "Get the Brand Deck" email registration
//    Include in BOTH mobile.html and desktop.html:  <script src="brand-register.js" defer></script>
//    Works with any <form> that contains an <input type="email"> and a submit button. */
// (function () {
//   var API_URL  = 'https://prod-ds-api.asort.com/api/v1/d/krayou/register'; // switch to the prod URL when you go live
//   var API_AUTH = 'ZXBsOmltQDEyMyM=';

//   function setMessage(form, text, ok) {
//     var msg = form.querySelector('.register-msg');
//     if (!msg) {
//       msg = document.createElement('p');
//       msg.className = 'register-msg text-xs font-semibold text-center mt-2';
//       msg.setAttribute('role', 'status');
//       form.appendChild(msg);
//     }
//     msg.textContent = text;
//     msg.style.color = ok ? '#556B2F' : '#b91c1c';
//   }

//   function onSubmit(e) {
//     e.preventDefault();
//     var form  = e.currentTarget;
//     var input = form.querySelector('input[type="email"]');
//     var btn   = form.querySelector('button[type="submit"]');
//     var label = btn && btn.querySelector('span');
//     var email = (input.value || '').trim();
//     if (!email) return;

//     var original = label ? label.textContent : '';
//     btn.disabled = true;
//     btn.style.opacity = '.7';
//     if (label) label.textContent = 'Submitting…';
//     setMessage(form, '', true);

//     fetch(API_URL, {
//       method: 'POST',
//       headers: { 'Authorization': API_AUTH, 'Content-Type': 'application/json' },
//       body: JSON.stringify({ email: email })
//     })
//       .then(function (res) {
//         return res.json().catch(function () { return {}; }).then(function (data) {
//           return { ok: res.ok, data: data };
//         });
//       })
//       .then(function (r) {
//         if (r.ok && (!r.data.status || r.data.status === 200)) {
//           setMessage(form, r.data.message || 'Email Registered!', true);
//           input.value = '';
//           if (label) label.textContent = 'Registered ✓';
//         } else {
//           throw new Error(r.data.message || 'Something went wrong');
//         }
//       })
//       .catch(function (err) {
//         setMessage(form, err.message === 'Failed to fetch'
//           ? 'Network error. Please try again.' : err.message, false);
//         btn.disabled = false;
//         btn.style.opacity = '';
//         if (label) label.textContent = original;
//       });
//   }

//   document.querySelectorAll('form').forEach(function (f) {
//     if (f.querySelector('input[type="email"]')) f.addEventListener('submit', onSubmit);
//   });
// })();
