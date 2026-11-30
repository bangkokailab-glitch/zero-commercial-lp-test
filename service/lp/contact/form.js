(() => {
  'use strict';
  // Submit on ZERO's own domain so the hosting anti-bot check can run normally.
  if (location.hostname === 'bangkokailab-glitch.github.io') {
    const destination = new URL('https://zero-s.jp/service/lp/contact/');
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination.href);
    return;
  }
  const form = document.getElementById('lp-contact-form');
  if (!form) return;
  // Recompute matching addresses before running native constraints, including autofill.
  form.noValidate = true;
  const deviceGroup = document.getElementById('single-device');
  const optionInputs = [...form.querySelectorAll('input[name="options"]')];
  const inputScreen = document.getElementById('input-screen');
  const confirmationScreen = document.getElementById('confirmation-screen');
  const confirmationList = document.getElementById('confirmation-list');
  const emailInput = document.getElementById('email');
  const emailConfirmation = document.getElementById('email-confirm');
  const emailConfirmationError = document.getElementById('email-confirm-error');
  const sendButton = document.getElementById('send-button');
  const editButton = document.getElementById('edit-button');
  const sendStatus = document.getElementById('send-status');
  // Sending is available on the official form only.
  const canSend = location.protocol === 'https:' && ['zero-s.jp', 'www.zero-s.jp'].includes(location.hostname);
  const endpoint = './send.php';
  sendButton.hidden = !canSend;
  document.getElementById('preview-note').hidden = canSend;
  let sending = false;
  let submissionId = null;
  let submittedPayload = null;
  let showEmailConfirmationError = false;
  function validateEmailConfirmation() {
    const mismatch = emailConfirmation.value !== '' && emailInput.value.trim() !== emailConfirmation.value.trim();
    emailConfirmation.setCustomValidity(mismatch ? 'メールアドレスが一致していません。同じメールアドレスをご入力ください。' : '');
    const invalid = !emailConfirmation.validity.valid;
    const showError = showEmailConfirmationError && invalid;
    emailConfirmationError.hidden = !showError;
    emailConfirmationError.textContent = !showError ? '' : emailConfirmation.validity.valueMissing
      ? '確認用のメールアドレスをご入力ください。'
      : emailConfirmation.validity.typeMismatch
        ? 'メールアドレスの形式をご確認ください。'
        : emailConfirmation.validationMessage;
    if (showError) emailConfirmation.setAttribute('aria-invalid', 'true');
    else emailConfirmation.removeAttribute('aria-invalid');
  }
  [emailInput, emailConfirmation].forEach(input => {
    input.addEventListener('input', validateEmailConfirmation);
    input.addEventListener('change', validateEmailConfirmation);
  });
  emailConfirmation.addEventListener('blur', () => {
    showEmailConfirmationError = true;
    validateEmailConfirmation();
  });
  emailConfirmation.addEventListener('invalid', () => {
    showEmailConfirmationError = true;
    validateEmailConfirmation();
  });
  const planLabel = Object.fromEntries([...form.querySelectorAll('input[name="plan"]')].map(input => {
    const card = input.closest('.choice-card');
    return [input.value, `${card.querySelector('.choice-title').textContent.trim()} ${card.querySelector('.choice-price').textContent.trim()}`];
  }));
  // Read the displayed option text so the confirmation always matches the price cards.
  const optionLabels = Object.fromEntries(optionInputs.map(input => {
    const card = input.closest('.choice-card');
    const title = card.querySelector('.choice-title').textContent.trim();
    const price = card.querySelector('.choice-price').textContent.trim();
    const description = card.querySelector('.choice-description')?.textContent.trim();
    return [input.value, `${title} ${price}（税別）${description ? '。' + description : ''}`];
  }));
  function updatePlan() {
    const isSingle = form.querySelector('input[name="plan"]:checked')?.value === 'single';
    deviceGroup.hidden = !isSingle;
    deviceGroup.disabled = !isSingle;
    deviceGroup.querySelectorAll('input').forEach(input => { input.required = isSingle; });
  }
  function updateOptions() {
    document.getElementById('options-count').textContent = `選択中 ${optionInputs.filter(input => input.checked).length}件`;
  }
  form.querySelectorAll('input[name="plan"]').forEach(input => input.addEventListener('change', updatePlan));
  optionInputs.forEach(input => input.addEventListener('change', updateOptions));
  document.getElementById('clear-options').addEventListener('click', () => {
    optionInputs.forEach(input => { input.checked = false; });
    updateOptions();
  });
  document.querySelectorAll('[data-plan-choice]').forEach(link => {
    link.addEventListener('click', () => {
      const value = link.dataset.planChoice;
      const input = form.querySelector(`input[name="plan"][value="${value}"]`);
      if (input) input.checked = true;
      updatePlan();
    });
  });
  const query = new URLSearchParams(window.location.search);
  const preselectedPlan = query.get('plan');
  if (preselectedPlan === 'dual' || preselectedPlan === 'single') {
    form.querySelector(`input[name="plan"][value="${preselectedPlan}"]`).checked = true;
    const device = query.get('device');
    if (preselectedPlan === 'single' && (device === 'sp' || device === 'pc')) {
      form.querySelector(`input[name="device"][value="${device}"]`).checked = true;
    }
  }
  updatePlan();
  updateOptions();
  function appendRow(label, content) {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    if (Array.isArray(content) && content.length) {
      const list = document.createElement('ul');
      content.forEach(value => { const item = document.createElement('li'); item.textContent = value; list.append(item); });
      dd.append(list);
    } else {
      dd.textContent = content || '未選択・未入力';
    }
    row.append(dt, dd);
    confirmationList.append(row);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    validateEmailConfirmation();
    if (!form.reportValidity()) return;
    sendStatus.hidden = true;
    const data = new FormData(form);
    confirmationList.replaceChildren();
    appendRow('制作プラン', planLabel[data.get('plan')]);
    appendRow('対応端末', data.get('plan') === 'dual' ? 'PC・スマートフォンの両方' : data.get('device') === 'pc' ? 'PCのみ' : 'スマートフォンのみ');
    document.querySelectorAll('#plan-common > div').forEach(row => {
      appendRow(row.querySelector('dt').textContent.trim(), row.querySelector('dd').innerText.trim());
    });
    appendRow('LP公開の希望時期', data.get('launch'));
    const selectedOptions = data.getAll('options').map(value => optionLabels[value]).filter(Boolean);
    appendRow('ご希望のオプション', selectedOptions.length ? selectedOptions : '選択なし');
    for (const [key, label] of [
      ['project_type', '制作のご相談内容'], ['purpose', 'LPで獲得したい行動'], ['existing_url', '現在のLP・サイトURL'],
      ['product', '商品・サービスについて'], ['copy_status', '原稿・商品情報の準備状況'], ['material_status', '写真・画像素材の準備状況'],
      ['message', 'その他のご希望・ご相談'], ['company', '会社名・屋号'], ['name', 'お名前'], ['email', 'メールアドレス'], ['sharing_email', '共有用Gmailアドレス'], ['phone', '電話番号']
    ]) appendRow(label, data.get(key)?.trim());
    inputScreen.hidden = true;
    confirmationScreen.hidden = false;
    document.getElementById('confirmation-title').focus();
    confirmationScreen.scrollIntoView({block: 'start'});
  });
  editButton.addEventListener('click', () => {
    if (sending) return;
    confirmationScreen.hidden = true;
    inputScreen.hidden = false;
    const first = form.querySelector('input[name="plan"]:checked') || form.querySelector('input[name="plan"]');
    first.focus({preventScroll:true});
    document.getElementById('plan').scrollIntoView({block:'start'});
  });
  async function request(body) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {method:body ? 'POST' : 'GET', mode:'same-origin', credentials:'same-origin', cache:'no-store', signal:controller.signal, headers:body ? {'Content-Type':'application/json',Accept:'application/json'} : {Accept:'application/json'}, ...(body ? {body:JSON.stringify(body)} : {})});
      return {response, result:await response.json()};
    } finally { clearTimeout(timeout); }
  }
  sendButton.addEventListener('click', async () => {
    if (!canSend || sending) return;
    validateEmailConfirmation();
    if (!form.checkValidity()) {
      editButton.click();
      form.reportValidity();
      return;
    }
    sending = true;
    sendButton.disabled = true;
    editButton.disabled = true;
    sendButton.textContent = '送信しています';
    sendStatus.hidden = true;
    try {
      const {response:tokenResponse, result:tokenResult} = await request();
      if (!tokenResponse.ok || tokenResult.ok !== true || typeof tokenResult.token !== 'string') throw new Error('送信の準備ができませんでした。時間をおいて、もう一度お試しください。');
      const data = new FormData(form);
      const payload = Object.fromEntries([...data.entries()].filter(([key]) => key !== 'options').map(([key,value]) => [key, String(value).trim()]));
      payload.options = data.getAll('options');
      const fingerprint = JSON.stringify(payload);
      if (fingerprint !== submittedPayload) {
        submissionId = crypto.randomUUID();
        submittedPayload = fingerprint;
      }
      payload.token = tokenResult.token;
      payload.submission_id = submissionId;
      const {response, result} = await request(payload);
      if (!response.ok || result.ok !== true) throw new Error(result.message || '送信できませんでした。入力内容は保持しています。時間をおいて、もう一度お試しください。');
      confirmationScreen.hidden = true;
      document.getElementById('success-screen').hidden = false;
      document.getElementById('success-title').focus();
      document.getElementById('success-screen').scrollIntoView({block:'start'});
      form.reset();
    } catch (error) {
      sendStatus.textContent = error instanceof TypeError || error instanceof SyntaxError || error.name === 'AbortError'
        ? '送信結果を確認できませんでした。入力内容は保持しています。通信状況をご確認のうえ、もう一度お試しください。'
        : error.message;
      sendStatus.hidden = false;
      sendStatus.focus();
    } finally {
      sending = false;
      sendButton.disabled = false;
      editButton.disabled = false;
      sendButton.textContent = 'この内容で送信する';
    }
  });
})();
