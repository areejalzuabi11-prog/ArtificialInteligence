// Hide and show app details
$(document).ready(function () {
  $(document).on('click', '.view-details', function () {
    var parentEl = $(this).closest('tr');
    parentEl.next().toggleClass('invisible');
    $(this).toggleClass('active');
  });

});

/* ---------------- Add App form validation + storage ---------------- */
$(function(){
  const form = $("#addAppForm");
  if (form.length === 0) return; // nothing to do if form not present

  function showError($el, msg){
    $el.addClass('fail');
    const $err = $el.nextAll('.error-msg').first();
    $err.text(msg).show().addClass('visible');
  }

  function clearError($el){
    $el.removeClass('fail');
    const $err = $el.nextAll('.error-msg').first();
    $err.hide().removeClass('visible');
  }

  function isUrl(str){
    try{ new URL(str); return true;}catch(e){return false}
  }

  form.on('submit', function(e){
    console.log('addAppForm submit handler triggered');
    e.preventDefault();
    // fields
    const appName = $('#app-name');
    const companyName = $('#company-name');
    const usageField = $('#usage-field');
    const isFree = $('#is-free');
    const appLink = $('#app-link');
    const appImage = $('#app-image');
    const appDescription = $('#app-description');

    let valid = true;
    // reset global
    $('#err-form-global').hide();

    // 1 - required: check empties
    const inputs = [appName, companyName, usageField, isFree, appLink, appImage, appDescription];
    inputs.forEach($el => { if (!$el.val() || $el.val().toString().trim() === ''){ showError($el, 'هذا الحقل مطلوب.'); valid = false; } else { clearError($el); }});

    // 2 - appName: single English word, no spaces
  if (appName.val() && !/^[A-Za-z]+$/.test(appName.val())){ showError(appName,'اسم التطبيق يجب أن يكون كلمة إنكليزية واحدة (حروف فقط) وبدون فراغات.'); valid = false; }

    // 3 - companyName: english letters and spaces allowed
    if (companyName.val() && !/^[A-Za-z ]+$/.test(companyName.val())){ showError(companyName,'اسم الشركة يجب أن يحتوي حروف إنكليزية فقط ويمكن أن يتضمن فراغات.'); valid = false; }

    // 4 - appImage url
    if (appImage.val() && !isUrl(appImage.val())){ showError(appImage,'رابط الصورة غير صالح.'); valid = false; }

    // 5 - appLink url
    if (appLink.val() && !isUrl(appLink.val())){ showError(appLink,'رابط الموقع غير صالح.'); valid = false; }

    if (!valid){ $('#err-form-global').show(); return; }

    // build app object
    const appObj = {
      id: Date.now(),
      name: appName.val().trim(),
      company: companyName.val().trim(),
      usage: usageField.val().trim(),
      pricing: isFree.val(),
      link: appLink.val().trim(),
      image: appImage.val().trim(),
      description: appDescription.val().trim()
    };

    // load existing apps from localStorage
    const key = 'appsList';
    let apps = [];
    try{ apps = JSON.parse(localStorage.getItem(key)) || []; }catch(e){ apps = []; }
    apps.push(appObj);
    localStorage.setItem(key, JSON.stringify(apps));

    // success feedback then redirect
    $('#success-msg').show();
    setTimeout(()=>{ window.location.href = 'apps.html'; }, 900);

  });

  // clear error states on reset
  form.on('reset', function(){
    form.find('.fail').removeClass('fail');
    form.find('.error-msg').hide().removeClass('visible');
    $('#err-form-global').hide();
    $('#success-msg').hide();
  });

  // Ensure the visible submit button triggers the same validation flow
  // (the button in the form was changed to type="button" to stop native submit)
  $('#addAppSubmit').on('click', function(e){
    e.preventDefault();
    form.trigger('submit');
  });
});

// Render stored apps on apps.html (user-added apps only)
$(function(){
  const userTbody = $('#user-apps tbody');
  if (userTbody.length === 0) return; // no user apps table on this page
  const key = 'appsList';
  let apps = [];
  try{ apps = JSON.parse(localStorage.getItem(key)) || []; }catch(e){ apps = []; }

  const $noMsg = $('#no-user-apps');
  if (!apps.length) {
    // show placeholder message and hide table body
    $noMsg.show();
    userTbody.empty();
    return;
  }

  // we have apps -> hide placeholder
  $noMsg.hide();
  userTbody.empty();
  apps.forEach(a => {
    const tr = $(
      `<tr>
        <td>${a.name}</td>
        <td>${a.company}</td>
        <td>${a.usage}</td>
        <td><span class="pay">${a.pricing === 'free' ? 'مجاني' : 'غير مجاني'}</span></td>
        <td><span class="view-details"></span></td>
      </tr>`
    );
    const more = $(
      `<tr class="app-more invisible"><td colspan="5">
          <div class="properties">
            <p><span>التطبيق: </span>${a.name}</p>
            <p><span>الشركة المنتجة: </span>${a.company}</p>
            <p><span> رابط الموقع الالكتروني: </span> <a href="${a.link}" target="_blank"> زيارة</a></p>
            <p><span>نبذة: </span>${a.description}</p>
            <p><span>صورة التطبيق</span></p>
          </div>
          <div class="images"><div><img src="${a.image}" alt="app-image"/></div></div>
        </td></tr>`
    );
    userTbody.append(tr).append(more);
  });
});
