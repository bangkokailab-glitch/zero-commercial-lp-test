(() => {
  'use strict';
  const form = document.getElementById('lp-contact-form');
  if (!form) return;
  const deviceGroup = document.getElementById('single-device');
  const optionInputs = [...form.querySelectorAll('input[name="options"]')];
  const inputScreen = document.getElementById('input-screen');
  const confirmationScreen = document.getElementById('confirmation-screen');
  const confirmationList = document.getElementById('confirmation-list');
  const planLabel = {
    dual: 'PC＋スマホLP制作プラン：30万円（税別）',
    single: '片方のみのLP制作プラン：27万円（税別）'
  };
  // Read the displayed option text so the confirmation always matches the price cards.
  const optionLabels = Object.fromEntries(optionInputs.map(input => {
    const card = input.closest('.choice-card');
    const title = card.querySelector('.choice-title').textContent.trim();
    const price = card.querySelector('.choice-price').textContent.trim();
    const description = card.querySelector('.choice-description')?.textContent.trim();
    return [input.value, `${title}：${price}（税別）${description ? '。' + description : ''}`];
  }));
  function updatePlan() {
    const isSingle = form.querySelector('input[name="plan"]:checked')?.value === 'single';
    deviceGroup.hidden = !isSingle;
    deviceGroup.disabled = !isSingle;
    deviceGroup.querySelectorAll('input').forEach(input => { input.required = isSingle; });
  }
  function updateOptions() {
    document.getElementById('options-count').textContent = `選択中：${optionInputs.filter(input => input.checked).length}件`;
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
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    confirmationList.replaceChildren();
    appendRow('制作プラン', planLabel[data.get('plan')]);
    appendRow('対応端末', data.get('plan') === 'dual' ? 'PC・スマートフォンの両方' : data.get('device') === 'pc' ? 'PCのみ' : 'スマートフォンのみ');
    appendRow('制作に含まれる内容', '企画構成・原稿編集・デザイン・構築。原稿の最終編集・内容確認はお客様の責任でお願いします。');
    appendRow('料金に含まれる修正', 'ファーストビュー（CVエリア）：3回\n下層ページ：2回\n原稿挿入後の文面修正：2回\n当社の誤りに起因する修正は、修正回数に含みません。\n追加修正チケットは初回発注時3万円／3回、後日5万円／3回（税別）。通常の追加修正は1回2万円（税別）。チケットの有効期限はデザイン確定から1年間です。');
    appendRow('LP公開の希望時期', data.get('launch'));
    const selectedOptions = data.getAll('options').map(value => optionLabels[value]).filter(Boolean);
    appendRow('ご希望のオプション', selectedOptions.length ? selectedOptions : '選択なし');
    for (const [key, label] of [
      ['project_type', '制作のご相談内容'], ['purpose', 'LPで獲得したい行動'], ['existing_url', '現在のLP・サイトURL'],
      ['product', '商品・サービスについて'], ['copy_status', '原稿・商品情報の準備状況'], ['material_status', '写真・画像素材の準備状況'],
      ['message', 'その他のご希望・ご相談'], ['company', '会社名・屋号'], ['name', 'お名前'], ['email', 'メールアドレス'], ['phone', '電話番号']
    ]) appendRow(label, data.get(key)?.trim());
    inputScreen.hidden = true;
    confirmationScreen.hidden = false;
    document.getElementById('confirmation-title').focus();
    confirmationScreen.scrollIntoView({block: 'start'});
  });
  document.getElementById('edit-button').addEventListener('click', () => {
    confirmationScreen.hidden = true;
    inputScreen.hidden = false;
    const first = form.querySelector('input[name="plan"]:checked') || form.querySelector('input[name="plan"]');
    first.focus({preventScroll:true});
    document.getElementById('plan').scrollIntoView({block:'start'});
  });
})();
