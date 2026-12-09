// Precision Paint Partners: site helpers (menu, year-built note, estimate request form).
// There is deliberately NO price calculator. Paint is quoted in writing after we see the rooms.
document.addEventListener('DOMContentLoaded', function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Soft note for homes built before 1978 (we still let them send it; we verify the year ourselves)
  var year = document.getElementById('year-built');
  var note = document.getElementById('yearNote');
  if (year && note) {
    var check = function () {
      var y = parseInt(year.value, 10);
      note.hidden = !(y > 1800 && y < 1978);
    };
    year.addEventListener('input', check);
    year.addEventListener('change', check);
  }

  // Estimate request form: send in the page, with a safe fallback to a normal form post
  var form = document.getElementById('quoteForm');
  var status = document.getElementById('formStatus');
  var submit = document.getElementById('submitBtn');
  if (!form) return;

  function say(kind, text) {
    status.className = 'status ' + kind;
    status.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var phone = (form.phone && form.phone.value || '').trim();
    var email = (form.email && form.email.value || '').trim();
    if (!phone && !email) { say('err', 'Please give us a phone number or an email so we can reply.'); return; }

    submit.disabled = true;
    submit.textContent = 'Sending...';
    say('', '');

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (res.ok) {
        form.reset();
        if (note) note.hidden = true;
        say('ok', 'Thank you, we got it. We reply to every request, usually the same day. For the fastest answer, call or text 979-703-0189.');
        submit.textContent = 'Sent';
      } else {
        throw new Error('bad response');
      }
    }).catch(function () {
      // Fall back to the plain form post so the request still reaches us
      
      HTMLFormElement.prototype.submit.call(form);
    });
  });
});
