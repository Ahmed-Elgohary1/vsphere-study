// Progress lives only in this browser (localStorage).
const store = {
  get(n) { try { return JSON.parse(localStorage.getItem('lesson-' + n)) || {}; } catch { return {}; } },
  set(n, patch) { try { localStorage.setItem('lesson-' + n, JSON.stringify({ ...store.get(n), ...patch })); } catch { /* private mode */ } },
};
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
  e.append(...kids);
  return e;
};
// Keeps "24 GB" in that order inside Arabic text.
const gb = (n) => `\u2066${n} GB\u2069`;
const lesson = document.querySelector('main')?.dataset.lesson;

/* What moves in each migration type */
function sim(root) {
  const modes = [
    ['vMotion', 'الـ Host بس', 1, 0, 'اللي اتنقل: الـ CPU والـ RAM. الـ disk فضل مكانه، عشان كده لازم Host 112 يكون شايف نفس الـ Datastore.'],
    ['Storage vMotion', 'الـ Datastore بس', 0, 1, 'اللي اتنقل: الـ disk. الـ VM لسه شغالة على نفس الـ Host.'],
    ['Change both', 'الاتنين (درس النهارده)', 1, 1, 'الاتنين اتنقلوا في عملية واحدة: الـ VM بقت على Host 112 والـ disk بتاعها على SAN-DS20.'],
  ];
  const stage = el('div', { class: 'stage', dir: 'ltr' });
  stage.innerHTML = `<div class="box host a"><b>Host 111</b></div><div class="box host b"><b>Host 112</b></div>
    <div class="box ds a"><b>SAN-DS15</b></div><div class="box ds b"><b>SAN-DS20</b></div>
    <div class="chip compute">CPU + RAM</div><div class="chip storage">Disk</div>`;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }, 'ده الوضع قبل النقل: الـ VM شغالة على Host 111 والـ disk على SAN-DS15.');
  const buttons = el('div', { class: 'choices' });
  const [chipC, chipS] = stage.querySelectorAll('.chip');
  const all = [];
  let timer;
  modes.forEach(([name, sub, c, s, text]) => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false', onclick() {
      clearTimeout(timer);
      all.forEach((x) => x.setAttribute('aria-pressed', x === b));
      chipC.classList.remove('moved'); chipS.classList.remove('moved');
      say.textContent = 'بيتنقل...';
      timer = setTimeout(() => {
        chipS.classList.toggle('moved', !!s); chipC.classList.toggle('moved', !!c);
        say.textContent = text;
      }, 700);
    } }, el('b', { dir: 'ltr' }, name), el('span', {}, sub));
    all.push(b); buttons.append(b);
  });
  root.append(buttons, stage, say);
}

/* Practice version of the vSphere Migrate wizard */
function wizard(root) {
  const { title, steps, summary: rows, done: doneText, task = 'Relocate virtual machine' } = JSON.parse(document.getElementById('wizard-data').textContent);
  let at = 0;
  const side = el('ol', { class: 'wsteps' });
  const pane = el('div', { class: 'wpane' });
  root.append(el('div', { class: 'wizard', dir: 'ltr' }, el('div', { class: 'wtitle' }, title), side, pane));
  const names = [...steps.map((s) => s.name), 'Ready to complete'];

  function draw(focus) {
    side.replaceChildren(...names.map((n, i) => el('li', { value: i + 1, class: i < at ? 'past' : i === at ? 'now' : '' }, n)));
    pane.replaceChildren();
    if (at === steps.length) return summary(focus);
    const s = steps[at];
    const say = el('p', { class: 'say', dir: 'rtl', 'aria-live': 'polite' });
    const next = el('button', { type: 'button', class: 'btn', disabled: '', onclick() { at++; draw(true); } }, 'NEXT');
    const heading = el('p', { class: 'wname', tabindex: '-1' }, s.name);
    const opts = s.options.map(([label, reply], i) => el('label', {},
      el('input', { type: 'radio', name: 'w' + at, onchange() {
        say.textContent = reply;
        say.className = 'say ' + (i === s.ok ? 'right' : 'wrong');
        next.disabled = i !== s.ok;
      } }), el('span', {}, label)));
    pane.append(heading, el('p', { dir: 'rtl' }, s.ask), ...opts, say, el('div', { class: 'wnav' }, next));
    if (focus) heading.focus({ preventScroll: true });
  }
  function summary(focus) {
    const table = el('table', {}, el('tbody', {}, ...rows.map(([k, v]) => el('tr', {}, el('th', { scope: 'row' }, k), el('td', {}, v)))));
    const heading = el('p', { class: 'wname', tabindex: '-1' }, 'Ready to complete');
    const out = el('div', { 'aria-live': 'polite' });
    const finish = el('button', { type: 'button', class: 'btn', onclick() {
      finish.disabled = true;
      const bar = el('i');
      const label = el('p', {}, `${task}: 0%`);
      out.append(label, el('div', { class: 'bar' }, bar));
      let p = 0;
      const t = setInterval(() => {
        p = Math.min(100, p + 5);
        bar.style.width = p + '%';
        label.textContent = `${task}: ${p}%`;
        if (p < 100) return;
        clearInterval(t);
        label.textContent = `${task}: Completed`;
        out.append(el('p', { class: 'say right', dir: 'rtl' }, doneText),
          el('button', { type: 'button', class: 'btn ghost', onclick() { at = 0; draw(true); } }, 'من الأول'));
      }, 120);
    } }, 'FINISH');
    pane.append(heading, el('div', { class: 'scroll' }, table), el('div', { class: 'wnav' }, finish), out);
    if (focus) heading.focus({ preventScroll: true });
  }
  draw(false);
}

/* Lesson 66: which migrations are possible for a given power state and disk location */
function can(root) {
  const groups = {
    power: ['حالة الـ VM', [['on', 'شغالة'], ['off', 'مقفولة']]],
    disk: ['الـ disk فين؟', [['local', 'Local على Host 111'], ['shared', 'Shared (SAN)']]],
    move: ['هتغيري إيه؟', [['host', 'الـ Host بس'], ['ds', 'الـ Datastore بس'], ['both', 'الاتنين']]],
  };
  const pick = { power: 'on', disk: 'local', move: 'host' };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const answer = () => {
    const { power, disk, move } = pick;
    if (move === 'host' && disk === 'local') return [false, 'مش هينفع. Host 112 مش هيعرف يوصل للـ disk، حتى لو الـ VM مقفولة. غيري الاتنين.'];
    if (power === 'off') return [true, 'هينفع، واسمه Cold Migration. الـ VM مقفولة، فاختلاف الـ CPU مش بيمنع النقل.'];
    if (move === 'host') return [true, 'هينفع، واسمه vMotion. الـ disk ثابت والاتنين Hosts شايفينه.'];
    if (move === 'ds') return [true, 'هينفع، واسمه Storage vMotion. الـ Host مش بيتغير، بس لازم يكون شايف الـ Datastore الجديدة.'];
    return disk === 'local'
      ? [true, 'هينفع، وده الـ Shared-nothing vMotion بتاع درس النهارده.']
      : [true, 'هينفع. نقل الاتنين مع بعض زي فيديو 65.'];
  };
  const show = () => { const [ok, text] = answer(); say.className = 'say ' + (ok ? 'right' : 'wrong'); say.textContent = text; };
  for (const [key, [title, options]] of Object.entries(groups)) {
    root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
      el('label', {}, el('input', { type: 'radio', name: key, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  }
  root.append(say);
  show();
}

/* Lesson 67: export or import, depending on where you are logged in and where the VM lives */
function side(root) {
  const pick = { me: 'a', vm: 'a' };
  const say = el('p', { class: 'say right', 'aria-live': 'polite' });
  const show = () => {
    say.textContent = pick.me === pick.vm
      ? 'Export: الـ VM عندك وهتبعتيها. كليك يمين على الـ VM، ثم Migrate، ثم Cross vCenter Server export، وبتكتبي بيانات الـ vCenter اللي هتروح له.'
      : 'Import: الـ VM عند التاني وهتجيبيها. كليك يمين على الـ Cluster بتاعك، ثم Import VMs، وبتكتبي بيانات الـ vCenter اللي هتاخدي منه.';
  };
  for (const [key, title] of [['me', 'إنتي داخلة على'], ['vm', 'الـ VM موجودة على']]) {
    root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...['a', 'b'].map((value) =>
      el('label', {}, el('input', { type: 'radio', name: 'side-' + key, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', { dir: 'ltr' }, 'vcsa-01' + value)))));
  }
  root.append(say);
  show();
}

/* Lesson 68: cluster memory is a sum, but each VM must fit on one host */
function pool(root) {
  const pick = { hosts: 3, vm: 32 };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const { hosts, vm } = pick;
    const total = hosts * 64;
    const head = `مجموع الـ Cluster: ${gb(total)}. `;
    const ok = vm <= 64;
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = head + (!ok
      ? (vm <= total ? 'المجموع يكفي، بس مفيش Host واحد عنده المساحة دي، فالـ VM مش هتشتغل.' : 'أكبر من المجموع ومن أي Host، فمش هتشتغل.')
      : hosts === 1 ? 'هتشتغل، بس لو الـ Host ده وقع مفيش مكان تاني تقوم فيه.'
      : 'هتشتغل على Host واحد، ولو HA متفعل ممكن تقوم على Host تاني لما ده يقع.');
  };
  for (const [key, title, options] of [['hosts', 'عدد الـ Hosts', [1, 2, 3, 4]], ['vm', 'RAM بتاعة الـ VM', [32, 48, 100, 200]]]) {
    root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map((value) =>
      el('label', {}, el('input', { type: 'radio', name: 'pool-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', { dir: 'ltr' }, key === 'vm' ? value + ' GB' : String(value))))));
  }
  root.append(say);
  show();
}

/* Lesson 69: which protection fits which problem */
function layer(root) {
  const cases = [
    ['كارت شبكة اتحرق', 'Component: NIC Teaming. الكارت التاني بيكمل.'],
    ['Host النور فصل عنه', 'vSphere HA: الـ VMs بتعمل restart على Host تاني. ولو VM مينفعش تقف خالص: Fault Tolerance.'],
    ['Host مخنوق والتاني فاضي', 'Server: DRS بيوزع الـ VMs لوحده بـ vMotion.'],
    ['Datastore قربت تتملي', 'Storage: Storage DRS، أو Storage vMotion بإيدك.'],
    ['حد مسح ملف مهم', 'Data: Backup. مفيش حاجة تانية في الرسمة هترجعه.'],
    ['المبنى كله وقع', 'Site: DR Site مع Replication و Site Recovery Manager.'],
  ];
  const say = el('p', { class: 'say right', 'aria-live': 'polite' }, cases[0][1]);
  root.append(el('div', { class: 'pick', role: 'group', 'aria-label': 'المشكلة' }, el('b', {}, 'المشكلة'), ...cases.map(([text, reply], i) =>
    el('label', {}, el('input', { type: 'radio', name: 'layer', ...(i === 0 && { checked: '' }), onchange() { say.textContent = reply; } }), el('span', {}, text)))), say);
}

/* Lesson 70: what failed, and what HA does about it */
function ha(root) {
  const groups = {
    what: ['إيه اللي وقع؟', [['host', 'Host عادي'], ['primary', 'الـ Primary Host'], ['os', 'الـ Guest OS'], ['app', 'الـ Application']]],
    vc: ['الـ vCenter', [['up', 'شغال'], ['down', 'واقع']]],
  };
  const pick = { what: 'host', vc: 'up' };
  const replies = {
    host: 'الـ Primary لاحظ إن النبض وقف، والـ VMs بتعمل restart على Host تاني.',
    primary: 'الـ Hosts الباقيين بينتخبوا Primary جديد، وهو يشغل الـ VMs على Host تاني.',
    os: 'VMware Tools وقفت تبعت نبض، فالـ VM بيتعملها reset على نفس الـ Host. ده لو VM Monitoring متفعل.',
    app: 'الـ VM بيتعملها restart على نفس الـ Host. ده لو البرنامج بيدعم Application Monitoring.',
  };
  const say = el('p', { class: 'say right', 'aria-live': 'polite' });
  const show = () => {
    say.textContent = replies[pick.what] + (pick.vc === 'down' ? ' والـ vCenter الواقع مش بيمنع ده، لأن القرار عند الـ Hosts نفسها.' : '');
  };
  for (const [key, [title, options]] of Object.entries(groups)) {
    root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
      el('label', {}, el('input', { type: 'radio', name: 'ha-' + key, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  }
  root.append(say);
  show();
}

/* Lesson 71: failure, partition or isolation, from the same checks HA makes */
function beat(root) {
  const pick = { net: 'no', ds: 'yes', gw: 'yes' };
  const rows = {};
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const { net, ds, gw } = pick;
    rows.ds.hidden = net === 'yes';
    rows.gw.hidden = net === 'yes' || ds === 'no';
    const [ok, text] = net === 'yes' ? [true, 'سليم. النبض واصل على الشبكة، فمفيش داعي نبص على الـ Datastore.']
      : ds === 'no' ? [false, 'Host Failure: ساكت على الشبكة والـ Datastore. الـ VMs هتعمل restart على Host تاني.']
      : gw === 'yes' ? [false, 'Network Partition: الـ Host شغال وشبكته شغالة، بس مقسوم عن الـ Primary. الـ VMs لسه شغالة عليه.']
      : [false, 'Network Isolation: الـ Host شغال بس مقطوع عن الكل. الـ VMs بتفضل شغالة عليه في الـ default.'];
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = text;
  };
  for (const [key, title] of [['net', 'نبض على الشبكة؟'], ['ds', 'نبض على الـ Datastore؟'], ['gw', 'الـ Host واصل للـ isolation address؟']]) {
    rows[key] = el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...[['yes', 'أيوه'], ['no', 'لأ']].map(([value, text]) =>
      el('label', {}, el('input', { type: 'radio', name: 'beat-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text))));
    root.append(rows[key]);
  }
  root.append(say);
  show();
}

/* Lesson 72: will HA bring this VM back after its host dies? */
function back(root) {
  const pick = { ha: 'yes', on: 'yes', disk: 'yes' };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const why = pick.ha === 'no' ? 'مش هترجع لوحدها. HA مقفول، فمحدش هيقومها غيرك.'
      : pick.on === 'no' ? 'مش هتقوم. كانت مقفولة أصلًا، و HA بيرجع الشغال بس.'
      : pick.disk === 'no' ? 'مش هترجع. ملفاتها جوه الـ Host اللي وقع، ومفيش Host تاني شايفها. هتستنى لحد ما يرجع.'
      : null;
    say.className = 'say ' + (why ? 'wrong' : 'right');
    say.textContent = why || 'هترجع. HA هيعمل لها restart على Host تاني، لو فيه عليه CPU و RAM فاضيين. زي CentOS في الفيديو.';
  };
  for (const [key, title, options] of [
    ['ha', 'vSphere HA', [['yes', 'شغال'], ['no', 'مقفول']]],
    ['on', 'الـ VM كانت', [['yes', 'شغالة'], ['no', 'مقفولة']]],
    ['disk', 'ملفاتها على', [['yes', 'Shared datastore'], ['no', 'Local datastore']]],
  ]) root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
    el('label', {}, el('input', { type: 'radio', name: 'back-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  root.append(say);
  show();
}

/* Lesson 73: what HA does when a datastore becomes unreachable, with the lab's settings */
function apd(root) {
  const groups = {
    type: ['المشكلة', [['apd', 'APD: الـ storage ساكت'], ['pdl', 'PDL: قال مش راجع']]],
    back: ['رجعت إمتى؟', [['early', 'بعد 60 ثانية'], ['mid', 'بعد 4 دقايق'], ['never', 'مرجعتش']]],
    seen: ['فيه Host تاني شايفها؟', [['yes', 'أيوه'], ['no', 'لأ']]],
  };
  const pick = { type: 'apd', back: 'early', seen: 'yes' };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const pdl = pick.type === 'pdl';
    const [ok, text] = !pdl && pick.back === 'early' ? [true, 'رجعت قبل الـ 140 ثانية، فـ HA معملش حاجة والـ VMs كملت.']
      : !pdl && pick.back === 'mid' ? [true, 'الـ 140 ثانية خلصوا، ورجعت وإحنا في انتظار الـ 3 دقايق. مفيش restart على Host تاني، وResponse recovery هو اللي بيحدد لو هيحصل reset.']
      : pick.seen === 'no' ? [false, 'مفيش Host تاني واصل للـ Datastore، فـ VMCP مش هيقدر يقوم الـ VMs. محتاجة تصلحي الـ storage أو ترجعي من Backup.']
      : pdl ? [true, 'HA مش بيستنى: قفل الـ VMs وقومها على الـ Host التاني على طول.']
      : [true, 'بعد 140 ثانية و 3 دقايق، HA قفل الـ VMs وقومها على الـ Host التاني.'];
    back.hidden = pdl;
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = text;
  };
  let back;
  for (const [key, [title, options]] of Object.entries(groups)) {
    const row = el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
      el('label', {}, el('input', { type: 'radio', name: 'apd-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text))));
    if (key === 'back') back = row;
    root.append(row);
  }
  root.append(say);
  show();
}

/* Lesson 74: does admission control let one more VM power on? */
function admit(root) {
  const total = 48, vm = 4;
  const pick = { used: '24', keep: '1' };
  const parts = ['used', 'new', 'free', 'kept'].map((name) => el('i', { class: name }));
  const bar = el('div', { class: 'capacity', 'aria-hidden': 'true' }, ...parts);
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const used = Number(pick.used), keep = Number(pick.keep) * 16;
    const free = total - keep - used, ok = free >= vm;
    const sizes = ok ? [used, vm, free - vm, keep] : [used, 0, Math.max(free, 0), Math.min(keep, total - used)];
    parts.forEach((part, i) => { part.style.flexGrow = sizes[i]; part.hidden = !sizes[i]; });
    const safe = used + vm <= total - 16;
    say.className = 'say ' + (ok && (keep || safe) ? 'right' : 'wrong');
    say.textContent = !ok
      ? `مرفوض. الـ ${gb(keep)} دول محجوزين للطوارئ، والمسموح تستعمليه ${gb(total - keep)}. إنتي عايزة ${gb(used + vm)}.`
      : keep ? `هتشتغل. بقى مستعمل ${gb(used + vm)} من ${gb(total - keep)} مسموحين، والـ ${gb(keep)} المحجوزين زي ما هم.`
      : safe ? `هتشتغل، ومحدش بيراجع. بالصدفة لسه فيه مكان لو Host واحد وقع.`
      : `هتشتغل، بس بخطر. لو Host وقع يفضل ${gb(32)}، وإنتي محتاجة ${gb(used + vm)}. يعني فيه VMs مش هتقوم.`;
  };
  for (const [key, title, options] of [
    ['used', 'المحجوز للـ VMs الشغالة', [['8', gb(8)], ['24', gb(24)], ['36', gb(36)]]],
    ['keep', 'نستحمل وقوع', [['1', '\u20661 Host\u2069'], ['2', '\u20662 Hosts\u2069'], ['0', 'Disabled']]],
  ]) root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
    el('label', {}, el('input', { type: 'radio', name: 'admit-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  root.append(bar, el('p', { class: 'capacity-key' }, ...[['used', 'مستعمل'], ['new', 'الـ VM الجديدة'], ['free', 'فاضي'], ['kept', 'محجوز للطوارئ']].map(([name, text]) =>
    el('span', {}, el('i', { class: name }), text))), say);
  show();
}

/* Lesson 75: which HA setting handles this problem? */
function watch(root) {
  const pick = { what: 'os', tools: 'yes' };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const answers = {
    host: () => [true, 'Host Failure Response: الـ VMs تعمل restart على Host تاني. دي مش محتاجة VMware Tools.'],
    os: (tools) => tools
      ? [true, 'VM Monitoring: النبض وقف، فبيعمل reset للـ VM على نفس الـ Host. لازم تكوني مفعلاه، لأنه مقفول في الديمو.']
      : [false, 'محدش هيلاحظ. من غير VMware Tools مفيش نبض HA يراقبه.'],
    app: (tools) => tools
      ? [true, 'VM and Application Monitoring، بشرط إن البرنامج نفسه بيدعم الميزة. VM Monitoring Only مش كفاية، لأن الـ OS شغال.']
      : [false, 'محدش هيلاحظ. الـ OS والـ Host شغالين، ومفيش VMware Tools توصل نبض البرنامج.'],
    iso: (tools) => tools
      ? [true, 'Response for Host Isolation: تقدري تختاري Shut down and restart VMs، والـ VM تقفل بأدب.']
      : [false, 'Response for Host Isolation شغال، بس Shut down مش هينفع من غير VMware Tools. هتتفصل فجأة.'],
    disk: () => [true, 'Datastore with PDL أو APD، اللي في فيديو 73. دي مش محتاجة VMware Tools.'],
  };
  const show = () => {
    const [ok, text] = answers[pick.what](pick.tools === 'yes');
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = text;
  };
  for (const [key, title, options] of [
    ['what', 'المشكلة', [['os', 'الـ OS مهنج'], ['app', 'البرنامج وقف'], ['host', 'الـ Host وقع'], ['iso', 'الـ Host اتعزل'], ['disk', 'الـ Datastore راحت']]],
    ['tools', 'VMware Tools', [['yes', 'متسطبة'], ['no', 'مش متسطبة']]],
  ]) root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
    el('label', {}, el('input', { type: 'radio', name: 'watch-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  root.append(say);
  show();
}

/* Lesson 76: is the database ready when the application VM starts? */
function order(root) {
  const pick = { db: 'highest', when: 'resources', tools: 'yes' };
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => {
    const [ok, text] = pick.db === 'medium' ? [false, 'مفيش ترتيب. الاتنين Medium، فهيقوموا مع بعض، والبرنامج ممكن يسبق.']
      : pick.when === 'resources' ? [false, 'الـ database بدأت الأول، بس HA مستناش. البرنامج هيبدأ على طول والـ database لسه بتقوم.']
      : pick.when === 'power' ? [false, 'أحسن شوية. الـ database اشتغلت، بس الـ OS بتاعها لسه بيحمل لما البرنامج يبدأ.']
      : pick.tools === 'yes' ? [true, 'هيلاقيها. البرنامج مش هيبدأ غير لما الـ OS بتاع الـ database يقوم. ولو الـ database بتاخد وقت بعدها، زودي Additional delay.']
      : [false, 'هيتأخر جدًا. مفيش VMware Tools تبعت النبض، فـ HA هيستنى لحد الـ timeout، يعني 10 دقايق، وبعدها يكمل.'];
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = text;
  };
  for (const [key, title, options] of [
    ['db', 'درجة الـ database', [['highest', 'Highest'], ['medium', 'Medium']]],
    ['when', 'نبدأ اللي بعدها لما', [['resources', 'Resources allocated'], ['power', 'Powered On'], ['guest', 'Guest Heartbeats']]],
    ['tools', 'VMware Tools على الـ database', [['yes', 'متسطبة'], ['no', 'مش متسطبة']]],
  ]) root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
    el('label', {}, el('input', { type: 'radio', name: 'order-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text)))));
  root.append(say);
  show();
}

/* Lesson 77: what DRS does at each automation level */
function balance(root) {
  const pick = { what: 'run', gap: 'big', level: 'full' };
  const rows = {};
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const bars = el('div', {});
  const bar = (name, from, to) => {
    const used = el('i', { class: 'used' }), free = el('i', { class: 'free' });
    used.style.flexGrow = to; free.style.flexGrow = 100 - to;
    return [el('p', { class: 'capacity-key' }, `${name}: ${from}%` + (from === to ? '' : ` وبقى ${to}%`)), el('div', { class: 'capacity', 'aria-hidden': 'true' }, used, free)];
  };
  const show = () => {
    const { what, gap, level } = pick;
    const running = what === 'run';
    rows.gap.hidden = bars.hidden = !running;
    const [high, low] = gap === 'big' ? [70, 30] : [50, 40];
    const moved = running && gap === 'big' && level === 'full';
    bars.replaceChildren(...bar('Host 1', high, moved ? 60 : high), ...bar('Host 2', low, moved ? 40 : low));
    const [ok, text] = what === 'on'
      ? level === 'manual' ? [false, 'هيقترح Host، والـ VM مش هتقوم لحد ما توافقي.'] : [true, 'هيختار أحسن Host ويشغلها عليه لوحده.']
      : what === 'fix'
        ? level === 'full' ? [true, 'هينقل كل الـ VMs الشغالة للـ Hosts التانية لوحده، والـ Host يبقى جاهز للصيانة.'] : [false, 'هيقترح نقل الـ VMs. الـ Host هيفضل مستني لحد ما توافقي أو تنقليهم بنفسك.']
        : gap === 'small' ? [true, 'مش هينقل، وده الصح. لو نقل VM بتاخد 10%، الأرقام هتتعكس بس.']
          : level === 'full' ? [true, 'نقل VM بتاخد 10% بـ vMotion لوحده. الفرق قل، والمستخدمين محسوش.']
            : [false, 'هيكتب اقتراح في Recommendations. لو محدش وافق، الزحمة هتفضل زي ما هي.'];
    say.className = 'say ' + (ok ? 'right' : 'wrong');
    say.textContent = text;
  };
  for (const [key, title, options] of [
    ['what', 'الموقف', [['run', 'الـ VMs شغالة'], ['on', 'Power On لـ VM جديدة'], ['fix', 'Host داخل صيانة']]],
    ['gap', 'حمل الـ Hosts', [['big', '70% و 30%'], ['small', '50% و 40%']]],
    ['level', 'Automation Level', [['manual', 'Manual'], ['partial', 'Partially'], ['full', 'Fully']]],
  ]) {
    rows[key] = el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
      el('label', {}, el('input', { type: 'radio', name: 'balance-' + key, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', {}, text))));
    root.append(rows[key]);
  }
  root.append(bars, say);
  show();
}

/* Lesson 78: can DRS move this VM? */
function picker(root, name, groups, judge) {
  const pick = Object.fromEntries(groups.map(([key, , options]) => [key, options[0][0]]));
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const show = () => { const [ok, text] = judge(pick); say.className = 'say ' + (ok ? 'right' : 'wrong'); say.textContent = text; };
  for (const [key, title, options] of groups) root.append(el('div', { class: 'pick', role: 'group', 'aria-label': title }, el('b', {}, title), ...options.map(([value, text]) =>
    el('label', {}, el('input', { type: 'radio', name: `${name}-${key}`, value, ...(pick[key] === value && { checked: '' }), onchange() { pick[key] = value; show(); } }), el('span', { dir: 'auto' }, text)))));
  root.append(say);
  show();
}

function canmove(root) {
  picker(root, 'canmove', [
    ['disk', 'ملفات الـ VM', [['shared', 'Shared storage'], ['local', 'Local datastore']]],
    ['vmotion', 'vMotion على الـ Hosts', [['on', 'شغال'], ['off', 'مش شغال']]],
    ['level', 'VM Override', [['none', 'مفيش'], ['manual', 'Manual'], ['off', 'Disabled']]],
  ], ({ disk, vmotion, level }) => level === 'off' ? [false, 'لأ، ومش هيقترح كمان. إنتي قلتي له يسيبها.']
      : disk === 'local' ? [false, 'لأ. الـ Host التاني مش شايف ملفاتها. زي ABCWSQL01 في الـ demo.']
        : vmotion === 'off' ? [false, 'لأ. من غير vMotion مفيش نقل لـ VM شغالة.']
          : level === 'manual' ? [false, 'مش لوحده. هيكتب اقتراح في Recommendations ويستنى موافقتك.']
            : [true, 'أيوه، هينقلها وهي شغالة. زي CentOS و Mail-SRV01 في الـ demo.']);
}

/* Lesson 79: where a VM starts under each VM-Host rule. The host group is 111 and 112; 113 is outside it. */
function rules(root) {
  picker(root, 'rules', [
    ['rule', 'العلاقة', [['must', 'Must run'], ['should', 'Should run'], ['mustnot', 'Must Not run'], ['shouldnot', 'Should Not run']]],
    ['up', 'الـ Hosts الشغالة', [['all', 'كلهم'], ['out', '113 بس'], ['in', '111 و 112 بس']]],
  ], ({ rule, up }) => {
    const inside = rule === 'must' || rule === 'should';
    const wanted = inside ? 'على 111 أو 112' : 'على 113';
    if (up === 'all' || (up === 'in') === inside) return [true, `هتقوم ${wanted}، زي ما الـ Rule عايزة.`];
    return rule.startsWith('must') ? [false, `مش هتقوم. الـ Rule إجبارية، وHA كمان بيحترمها.`]
      : [true, `هتقوم ${inside ? 'على 113' : 'على 111 أو 112'}. مش المفضل، بس أحسن ما تفضل واقفة.`];
  });
}

/* Lesson 80: vCLS VMs = one per host up to three, for each cluster */
function vcls(root) {
  picker(root, 'vcls', [
    ['hosts', 'Hosts في كل Cluster', [['1', '1'], ['2', '2'], ['3', '3'], ['10', '10']]],
    ['clusters', 'عدد الـ Clusters', [['1', '1'], ['3', '3'], ['10', '10']]],
  ], ({ hosts, clusters }) => {
    const each = Math.min(hosts, 3);
    return [true, `${each} في كل Cluster، يعني الإجمالي ${each * clusters}.${hosts > 3 ? ' الـ Hosts كتير، بس الحد الأقصى 3.' : ''}`];
  });
}

/* Lesson 81: the EVC mode follows the oldest CPU; never across vendors */
function evc(root) {
  const age = ['Nehalem', 'Haswell', 'Skylake', 'Ice Lake'];
  const gens = (list) => list.map((g) => [g, g]);
  picker(root, 'evc', [
    ['a', 'الـ Hosts القديمة', gens(['Haswell', 'Nehalem', 'Skylake'])],
    ['b', 'الـ Host الجديد', gens(['Ice Lake', 'Skylake', 'AMD Zen'])],
  ], ({ a, b }) => {
    if (b === 'AMD Zen') return [false, 'مينفعش. القديمة Intel والجديد AMD، و EVC لازم نفس الشركة.'];
    if (a === b) return [true, 'الاتنين نفس الجيل، فمش محتاجة EVC دلوقتي.'];
    return [true, `اختاري ${age[Math.min(age.indexOf(a), age.indexOf(b))]}، لأنه الأقدم. والجديد هيخبي المميزات الزيادة.`];
  });
}

/* Lesson 82: is this vSAN design valid, and how much raw space does it give? */
function vsan(root) {
  picker(root, 'vsan', [
    ['hosts', 'عدد الـ Hosts', [['3', '3'], ['2', '2'], ['5', '5']]],
    ['disks', 'Capacity في كل Host', [['4', '4'], ['7', '7'], ['8', '8']]],
    ['type', 'النوع', [['hybrid', 'Hybrid'], ['flash', 'All-Flash']]],
    ['net', 'الشبكة', [['1', '1 Gb'], ['10', '10 Gb']]],
  ], ({ hosts, disks, type, net }) => hosts === '2' ? [false, 'لأ. محتاجة 3 Hosts على الأقل.']
    : disks === '8' ? [false, 'لأ. المجموعة آخرها 7 هاردات. اعملي مجموعة تانية بـ Cache لوحدها.']
      : type === 'flash' && net === '1' ? [false, 'لأ. الـ All-Flash محتاج شبكة \u206610 Gb\u2069.']
        : [true, `ينفع. المساحة الخام حوالي ${hosts * disks} تيرا: ${hosts} Hosts في ${disks} هاردات. والـ Cache مش محسوب.`]);
}

/* Lesson 83: which disk ends up marked as flash? */
function ssd(root) {
  picker(root, 'ssd', [
    ['power', 'الـ VM', [['on', 'Powered On'], ['off', 'Powered Off']]],
    ['name', 'Name', [['0:2', 'scsi0:2.virtualSSD'], ['3:0', 'scsi3:0.virtualSSD'], ['0:3', 'scsi0:3.virtualSSD']]],
    ['value', 'Value', [['1', '1'], ['0', '0']]],
  ], ({ power, name, value }) => power === 'on' ? [false, 'لأ. اقفلي الـ VM الأول.']
    : name === '3:0' ? [false, 'لأ. الرقمين معكوسين، ومفيش هارد على العنوان ده.']
      : value === '0' ? [false, 'لأ. القيمة 0 معناها مش SSD، فهيفضل HDD.']
        : name === '0:2' ? [false, 'لأ. ده عنوان الهارد الـ 80، فهو اللي هيبقى Flash. والـ 20 هيفضل HDD.']
          : [true, 'أيوه. الهارد الـ 20 بقى Flash، وينفع Cache لـ vSAN.']);
}

/* Lesson 84: does turning on vSAN with these choices work? */
function claim(root) {
  picker(root, 'claim', [
    ['ha', 'vSphere HA', [['on', 'On'], ['off', 'Off']]],
    ['vmk', 'VMkernel لـ vSAN', [['2', 'على 2 Hosts'], ['3', 'على الـ 3']]],
    ['flash', 'هارد Flash', [['cap', 'Capacity'], ['cache', 'Cache']]],
    ['hdd', 'هارد HDD', [['none', 'Do not claim'], ['cap', 'Capacity']]],
  ], ({ ha, vmk, flash, hdd }) => ha === 'on' ? [false, 'لأ. اقفلي HA الأول، وشغليه بعد ما تخلصي.']
    : flash !== 'cache' ? [false, 'لأ. مفيش Cache. الـ Flash هو الوحيد اللي ينفع.']
      : hdd !== 'cap' ? [false, 'لأ. فيه Cache، بس مفيش هارد للتخزين.']
        : vmk === '2' ? [false, 'لأ. فيه Host مش عارف يكلم الباقي، والمساحة ممكن تفضل صفر.']
          : [true, 'أيوه. ظهر vsanDatastore مساحته حوالي 240 جيجا. دلوقتي شغلي HA تاني.']);
}

/* Lesson 85: does this storage policy fit the cluster, and what does 100 GB cost? */
function policy(root) {
  const plans = { none: [3, 100, 0], r1: [3, 200, 1], r5: [4, 133, 1], r12: [5, 300, 2], r6: [6, 150, 2] };
  picker(root, 'policy', [
    ['plan', 'الـ policy', [['r1', '1 failure, RAID-1'], ['r5', '1 failure, RAID-5'], ['r12', '2 failures, RAID-1'], ['r6', '2 failures, RAID-6'], ['none', 'No redundancy']]],
    ['hosts', 'عدد الـ Hosts', [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']]],
    ['type', 'نوع vSAN', [['hybrid', 'Hybrid'], ['flash', 'All-Flash']]],
  ], ({ plan, hosts, type }) => {
    const [need, size, ftt] = plans[plan];
    if ((plan === 'r5' || plan === 'r6') && type === 'hybrid') return [false, 'لأ. الاختيار ده محتاج All-Flash.'];
    if (hosts < need) return [false, `لأ. محتاجة ${need} Hosts على الأقل.`];
    return ftt ? [true, `ينفع. هتاخد ${size} جيجا، وتستحمل وقوع ${ftt === 1 ? 'Host واحد' : '2 Hosts'}.`]
      : [false, 'هتاخد 100 جيجا بس، لكن لو الـ Host وقع البيانات تروح. للتجارب بس.'];
  });
}

/* Lesson 86: how many lost disks does each RAID type survive? */
function raid(root) {
  const why = {
    r0: ['البيانات راحت. مفيش نسخة ولا Parity.', 'البيانات راحت. مفيش نسخة ولا Parity.'],
    r1: ['عايشة. النسخة التانية كاملة.', 'النسختين راحوا. البيانات راحت.'],
    r10: ['عايشة. الجزء ده ليه نسخة.', 'على حسب الحظ: لو الاتنين نسخ لنفس الجزء، البيانات تروح. متعتمديش عليه.'],
    r5: ['عايشة. الـ Parity بترجع الجزء الضايع.', 'راحت. Parity واحدة ترجع جزء واحد بس.'],
    r6: ['عايشة. ولسه تستحمل هارد كمان.', 'عايشة. عندك 2 Parity.'],
  };
  picker(root, 'raid', [
    ['type', 'النوع', [['r0', 'RAID 0'], ['r1', 'RAID 1'], ['r10', 'RAID 10'], ['r5', 'RAID 5'], ['r6', 'RAID 6']]],
    ['lost', 'كام هارد وقع؟', [['1', 'واحد'], ['2', 'اتنين في نفس الوقت']]],
  ], ({ type, lost }) => [type === 'r6' || (type !== 'r0' && lost === '1'), why[type][lost - 1]]);
}

/* Lesson 87: does a RAID-1, FTT=1 VM survive a host or a whole rack going down? */
function racks(root) {
  const few = 'مش مضمونة. محتاجة 3 domains: نسختين و Witness. مع 2 بس، الـ policy مش هتتحقق.';
  const say = {
    none: { host: 'عايشة. النسخة التانية على Host تاني.', rack: 'على حسب الحظ! ممكن النسختين يكونوا في نفس الـ Rack ده.' },
    two: { host: few, rack: few },
    three: { host: 'عايشة. النسخة التانية في Rack تاني.', rack: 'عايشة. بس مفيش Rack رابع لنسخة جديدة، فصلحيه بسرعة.' },
    four: { host: 'عايشة. النسخة التانية في Rack تاني.', rack: 'عايشة. والـ vSAN يقدر يعمل نسخة جديدة في الـ Rack الرابع.' },
  };
  picker(root, 'racks', [
    ['split', 'التقسيم', [['none', 'من غير Fault Domains'], ['two', '2 Fault Domains'], ['three', '3 Fault Domains'], ['four', '4 Fault Domains']]],
    ['down', 'إيه اللي وقع؟', [['host', 'سيرفر واحد (Host)'], ['rack', 'دولاب كامل (Rack)']]],
  ], ({ split, down }) => [split !== 'two' && !(split === 'none' && down === 'rack'), say[split][down]]);
}

/* Lesson 88: can these two datastores share a datastore cluster? */
function join(root) {
  picker(root, 'join', [
    ['type', 'النوع', [['vmfs', 'VMFS + VMFS'], ['nfs', 'NFS + NFS'], ['mix', 'VMFS + NFS'], ['vsan', 'VMFS + vSAN']]],
    ['hosts', 'واصلين لمين؟', [['all', 'كل الـ Hosts'], ['one', 'واحد منهم على Host واحد بس']]],
    ['size', 'المساحة والسرعة', [['same', 'زي بعض'], ['diff', 'مختلفين']]],
  ], ({ type, hosts, size }) => type === 'vsan' ? [false, 'لأ. الـ vSAN مش مدعوم في Datastore Cluster خالص.']
      : type === 'mix' ? [false, 'لأ. لازم نفس النوع: يا كلهم VMFS، يا كلهم NFS.']
        : hosts === 'one' ? [false, type === 'nfs' ? 'لأ. لازم الاتنين يكونوا متوصلين بكل الـ Hosts.' : 'لأ. الـ local واصل لـ Host واحد بس، فالباقي مش هيشوف الهارد بعد النقل.']
          : [true, size === 'diff' ? 'أيوه. المساحة والسرعة المختلفة مش مشكلة.' : 'أيوه، كله تمام.']);
}

/* Lesson 89: which Storage DRS rule fits this case? */
function apart(root) {
  const right = { disks: 'vmdk', copies: 'vm', normal: 'none' };
  picker(root, 'apart', [
    ['need', 'الموقف', [['normal', 'هاردين عاديين لنفس الـ VM'], ['disks', 'هاردين لنفس الـ VM عليهم ضغط'], ['copies', 'اتنين VMs نسخة من بعض']]],
    ['rule', 'القاعدة', [['none', 'من غير قاعدة (الـ default)'], ['vmdk', 'قاعدة VMDK anti-affinity'], ['vm', 'قاعدة VM anti-affinity']]],
    ['stores', 'عدد الـ datastores', [['one', 'واحد'], ['two', 'اتنين']]],
  ], ({ need, rule, stores }) => rule !== right[need]
    ? [false, need === 'normal' ? 'لأ. مفيش سبب للفصل. الـ default بيخلي هارداتها مع بعض، وده المطلوب.'
      : need === 'disks' ? (rule === 'vm' ? 'لأ. دي بتفصل VMs عن بعض. إنتي عندك VM واحدة.' : 'لأ. الـ default هيخليهم مع بعض، والزحمة هتفضل.')
        : rule === 'vmdk' ? 'لأ. دي لهاردات VM واحدة. إنتي عندك اتنين VMs.' : 'لأ. من غير قاعدة، ممكن الاتنين يبقوا على نفس الـ datastore ويقعوا مع بعض.']
    : need === 'normal' ? [true, 'أيوه. هارداتها مع بعض، ومش محتاجة تعملي حاجة.']
      : stores === 'one' ? [false, 'القاعدة صح، بس مفيش datastore تاني تبعدي عليه.']
        : [true, need === 'disks' ? 'أيوه. كل هارد على datastore، والضغط اتقسم.' : 'أيوه. لو datastore وقع، النسخة التانية موجودة.']);
}

/* Lesson 90: delete the snapshot or revert to it? */
function snap(root) {
  picker(root, 'snap', [
    ['result', 'الـ Update', [['good', 'نجح'], ['bad', 'بوّظ البرنامج']]],
    ['act', 'هتعملي إيه؟', [['delete', 'هعمل Delete'], ['revert', 'هعمل Revert']]],
    ['memory', 'الـ Snapshot', [['no', 'من غير ميموري'], ['yes', 'بالميموري']]],
  ], ({ result, act, memory }) => result === 'good'
    ? act === 'delete' ? [true, 'مظبوط. الـ Update اندمج مع الهارد الأصلي، ونقطة الرجوع اتمسحت.'] : [false, 'لأ. كده الـ Update هيضيع مع إنه نجح.']
    : act === 'delete' ? [false, 'لأ! كده المشكلة هتثبت، ومش هتقدري ترجعي.']
      : [true, memory === 'yes' ? 'مظبوط. رجعتي لقبل الـ Update، والـ VM شغالة زي ما كانت.' : 'مظبوط. رجعتي لقبل الـ Update، بس الـ VM مقفولة. شغليها.']);
}

/* Lesson 91: plain snapshot, quiesced snapshot or consolidate? */
function calm(root) {
  const right = { update: 'plain', backup: 'quiesce', left: 'consolidate' };
  const why = {
    update: 'نقطة رجوع سريعة قبل الـ Update. Snapshot عادي كفاية.',
    backup: 'عشان SQL يخلص الكتابة الأول، والنسخة تطلع سليمة.',
    left: 'القايمة فاضية والـ Deltas لسه موجودة، فلازم تندمج مع الهارد الأصلي.',
  };
  const wrong = {
    'update/quiesce': 'هينفع، بس بياخد وقت أطول ومش محتاجاه هنا.',
    'update/consolidate': 'مفيش Deltas فاضلة عشان تدمجيها. إنتي محتاجة نقطة رجوع.',
    'backup/plain': 'النسخة ممكن تطلع كأن الكهربا قطعت فجأة، و SQL في نص الكتابة.',
    'backup/consolidate': 'ده للدمج. مش بيجهز الـ VM للنسخ.',
    'left/plain': 'كده هتزودي Delta كمان!',
    'left/quiesce': 'كده هتزودي Delta كمان!',
  };
  picker(root, 'calm', [
    ['need', 'الموقف', [['update', 'هنزل Update، وعايزة نقطة رجوع سريعة'], ['backup', 'برنامج Backup هينسخ VM عليها SQL'], ['left', 'القايمة فاضية، بس فيه Delta disks في الفولدر']]],
    ['act', 'هتختاري إيه؟', [['plain', 'الـ Snapshot العادي'], ['quiesce', 'الـ Snapshot مع Quiesce'], ['consolidate', 'الـ Consolidate']]],
  ], ({ need, act }) => right[need] === act ? [true, `مظبوط. ${why[need]}`] : [false, wrong[`${need}/${act}`]]);
}

/* Lesson 92: can Fault Tolerance be turned on for this VM? */
function twin(root) {
  picker(root, 'twin', [
    ['cpu', 'الـ VM', [['2', 'فيها 2 vCPU'], ['8', 'فيها 8 vCPU'], ['12', 'فيها 12 vCPU']]],
    ['license', 'الرخصة', [['standard', 'رخصة Standard'], ['plus', 'رخصة Enterprise Plus']]],
    ['ha', 'الـ vSphere HA', [['on', 'شغال'], ['off', 'مقفول']]],
  ], ({ cpu, license, ha }) => +cpu > 8 ? [false, 'لأ. الحد الأقصى 8 vCPU مع أي رخصة. الـ HA هيحميها، بس بـ Restart.']
    : +cpu > 2 && license === 'standard' ? [false, 'لأ. رخصة Standard أقصاها 2 vCPU.']
      : ha === 'off' ? [false, 'لسه. شغلي الـ HA على الـ Cluster الأول.']
        : [true, 'ينفع. باقي تتأكدي من شبكة FT logging على كل Host.']);
}

/* Lesson 93: will Update Planner answer this question, and where? */
function planner(root) {
  picker(root, 'planner', [
    ['net', 'إنترنت الـ vCenter', [['on', 'واصل، مباشر أو Proxy'], ['off', 'مقفول']]],
    ['ceip', 'برنامج CEIP', [['yes', 'مشتركة'], ['no', 'مش مشتركة']]],
    ['what', 'عايزة تحدّثي إيه؟', [['vcenter', 'الـ vCenter'], ['esxi', 'الـ ESXi'], ['backup', 'برنامج Veeam']]],
  ], ({ net, ceip, what }) => what === 'backup' ? [false, 'لأ. ده مش من VMware، فراجعي توافقه من موقع الشركة بتاعته.']
    : net === 'off' ? [false, 'لأ. من غير إنترنت مش هيجيب معلومات. راجعي التوافق بإيدك من موقع الـ Interoperability Matrix.']
      : ceip === 'no' ? [false, 'لسه. اشتركي في CEIP الأول، من Administration.']
        : what === 'vcenter' ? [true, 'أيوه. شوفي من Updates وبعدها Update Planner. والتحديث نفسه من صفحة بورت 5480.']
          : [true, 'أيوه. شوفي من Monitor وبعدها Interoperability. والتحديث نفسه من Lifecycle Manager.']);
}

/* Scored quiz; options are shuffled on every attempt */
function quiz(root) {
  const data = JSON.parse(document.getElementById('quiz-data').textContent);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function start() {
    let right = 0, answered = 0;
    const score = el('div', { class: 'score', 'aria-live': 'polite' });
    const best = store.get(lesson).best;
    score.textContent = best == null ? `${data.length} أسئلة. اختاري إجابة وهتشوفي السبب على طول.` : `أحسن نتيجة ليكي: ${best} من ${data.length}`;
    const cards = data.map((item, n) => {
      const why = el('p', { class: 'say', 'aria-live': 'polite' });
      const btns = shuffle(item.options.map((text, i) => ({ text, ok: i === item.answer }))).map((o) => {
        const b = el('button', { type: 'button', dir: /[\u0600-\u06FF]/.test(o.text) ? 'rtl' : 'ltr', onclick() {
          btns.forEach((x) => { x.b.disabled = true; if (x.ok) x.b.classList.add('right'); });
          if (o.ok) right++; else b.classList.add('wrong');
          answered++;
          why.className = 'say ' + (o.ok ? 'right' : 'wrong');
          why.textContent = (o.ok ? 'صح. ' : 'مش دي. ') + item.why;
          score.textContent = `${right} صح من ${answered}`;
          if (answered === data.length) finish();
        } }, o.text);
        return { b, ok: o.ok };
      });
      return el('fieldset', {}, el('legend', {}, `${n + 1}. ${item.q}`), ...btns.map((x) => x.b), why);
    });
    function finish() {
      store.set(lesson, { best: Math.max(right, store.get(lesson).best ?? 0) });
      const msg = right >= data.length * 0.8 ? 'ممتاز، إنتي فاهمة الدرس.' : 'راجعي أسباب الأسئلة اللي غلطتي فيها، وبعدين جربي تاني.';
      root.append(el('div', { class: 'note key' }, el('b', {}, `النتيجة: ${right} من ${data.length}`), msg),
        el('button', { type: 'button', class: 'btn', onclick() { start(); root.scrollIntoView(); } }, 'أعيد الاختبار'));
    }
    root.replaceChildren(score, ...cards);
  }
  start();
}

const widgets = { sim, wizard, can, side, pool, layer, ha, beat, back, admit, watch, order, balance, canmove, rules, vcls, evc, vsan, ssd, claim, policy, raid, racks, join, apart, snap, calm, twin, planner, apd, quiz };
document.querySelectorAll('[data-widget]').forEach((r) => widgets[r.dataset.widget](r));

const done = document.getElementById('done');
if (done) {
  const show = () => { const d = !!store.get(lesson).done; done.textContent = d ? 'الدرس خلص ✓' : 'خلصت الدرس ده'; done.setAttribute('aria-pressed', d); };
  done.addEventListener('click', () => { store.set(lesson, { done: !store.get(lesson).done }); show(); });
  show();
}

const progress = document.getElementById('progress');
if (progress) {
  const ready = [...document.querySelectorAll('.ready')];
  let n = 0;
  ready.forEach((li) => {
    const s = store.get(li.dataset.n);
    if (s.done) { n++; li.classList.add('finished'); }
    const bits = [s.done && 'خلص ✓', s.best != null && `أحسن نتيجة ${s.best}`].filter(Boolean);
    if (bits.length) li.querySelector('.state').textContent = bits.join('، ');
  });
  progress.textContent = `خلصتي ${n} من ${ready.length} دروس جاهزة. التقدم بيتحفظ على الجهاز ده بس.`;
}

/* The link itself carries the lesson context; the clipboard copy is a fallback if the chat opens empty. */
const ask = document.getElementById('ask');
ask?.addEventListener('click', () => {
  navigator.clipboard?.writeText(ask.dataset.prompt).then(() => { document.getElementById('ask-note').hidden = false; }, () => {});
});
