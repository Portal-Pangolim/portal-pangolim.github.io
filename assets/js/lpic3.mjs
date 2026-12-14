import { objectives } from './lpic3-objectives.mjs';
import { questions } from './lpic3-questions.mjs';
import { explanations } from './lpic3-explanations.mjs';

const key = 'pangolim-lpic3-v1';
const locale = (() => {
  const value = typeof document === 'undefined' ? 'pt-BR' : document.documentElement.lang;
  return value.startsWith('es') ? 'es' : value.startsWith('en') ? 'en' : 'pt';
})();
const words = {
  pt: {
    complete: 'objetivos completos', weighted: 'ponderado', minutes: 'minutos registrados', theory: 'Teoria revisada', lab: 'Laboratório validado',
    register: 'Registrar sessão', goal: 'Objetivo', date: 'Data do estudo', mins: 'Minutos', summary: 'Resumo e referência (sem segredos)', save: 'Registrar',
    history: 'Histórico de avaliações', emptyHistory: 'Nenhum simulado concluído.', export: 'Exportar registros JSON',
    exam: 'Simulado — 60 questões / 90 min', bank: 'Banco completo — 300 questões / sem cronômetro', module: 'Módulo', practiceMode: 'Modo de prática', start: 'Iniciar',
    time: 'Tempo restante', question: 'Questão', answered: 'Respondidas', previous: 'Anterior', next: 'Próxima', jump: 'Ir para questão', finish: 'Finalizar',
    finishAsk: 'Finalizar e corrigir? Questões em branco contam como erro.', result: 'Resultado', correct: 'Correta', yourAnswer: 'Sua resposta', blank: 'Em branco',
    why: 'Explicação', newTry: 'Nova tentativa', noStorage: 'Armazenamento indisponível; exporte antes de sair.', storageWarn: 'armazenamento indisponível: exporte antes de sair',
    examName: 'Simulado', bankName: 'Banco completo', untimed: 'sem cronômetro', minutesPlaceholder: 'Minutos', notePlaceholder: 'Resumo e referência (sem segredos)',
  },
  en: {
    complete: 'objectives complete', weighted: 'weighted progress', minutes: 'minutes logged', theory: 'Theory reviewed', lab: 'Lab validated',
    register: 'Log a study session', goal: 'Objective', date: 'Study date', mins: 'Minutes', summary: 'Summary and reference (no secrets)', save: 'Save session',
    history: 'Practice history', emptyHistory: 'No practice test completed.', export: 'Export JSON records',
    exam: 'Practice exam — 60 questions / 90 min', bank: 'Full bank — 300 questions / untimed', module: 'Module', practiceMode: 'Practice mode', start: 'Start',
    time: 'Time remaining', question: 'Question', answered: 'Answered', previous: 'Previous', next: 'Next', jump: 'Go to question', finish: 'Finish',
    finishAsk: 'Finish and grade? Blank answers count as incorrect.', result: 'Result', correct: 'Correct answer', yourAnswer: 'Your answer', blank: 'Blank',
    why: 'Explanation', newTry: 'New attempt', noStorage: 'Storage is unavailable; export your records before leaving.', storageWarn: 'storage is unavailable; export your records before leaving',
    examName: 'Practice exam', bankName: 'Full bank', untimed: 'untimed', minutesPlaceholder: 'Minutes', notePlaceholder: 'Summary and reference (no secrets)',
  },
  es: {
    complete: 'objetivos completados', weighted: 'progreso ponderado', minutes: 'minutos registrados', theory: 'Teoría revisada', lab: 'Laboratorio validado',
    register: 'Registrar sesión de estudio', goal: 'Objetivo', date: 'Fecha de estudio', mins: 'Minutos', summary: 'Resumen y referencia (sin secretos)', save: 'Guardar sesión',
    history: 'Historial de prácticas', emptyHistory: 'No hay simulacros completados.', export: 'Exportar registros JSON',
    exam: 'Simulacro — 60 preguntas / 90 min', bank: 'Banco completo — 300 preguntas / sin cronómetro', module: 'Módulo', practiceMode: 'Modo de práctica', start: 'Iniciar',
    time: 'Tiempo restante', question: 'Pregunta', answered: 'Respondidas', previous: 'Anterior', next: 'Siguiente', jump: 'Ir a la pregunta', finish: 'Finalizar',
    finishAsk: '¿Finalizar y corregir? Las respuestas en blanco cuentan como error.', result: 'Resultado', correct: 'Respuesta correcta', yourAnswer: 'Tu respuesta', blank: 'En blanco',
    why: 'Explicación', newTry: 'Nuevo intento', noStorage: 'El almacenamiento no está disponible; exporta los registros antes de salir.', storageWarn: 'almacenamiento no disponible: exporta los registros antes de salir',
    examName: 'Simulacro', bankName: 'Banco completo', untimed: 'sin cronómetro', minutesPlaceholder: 'Minutos', notePlaceholder: 'Resumen y referencia (sin secretos)',
  },
}[locale];

const objectiveNames = {
  en: ['Samba architecture and protocols','Samba configuration','Maintenance and backup','Samba troubleshooting','AD domain controller','Active Directory DNS','Users, groups, and Kerberos','Member server and Winbind','Local Samba accounts','Share configuration','File security and ACLs','DFS','Samba/CUPS printing','Linux NSS/PAM/SSSD authentication','Linux CIFS clients','Windows clients and GPO','FreeIPA installation and replication','FreeIPA entities and authorization','FreeIPA and AD trust','NFSv4, ACLs, and Kerberos'],
  es: ['Arquitectura y protocolos de Samba','Configuración de Samba','Mantenimiento y copias de seguridad','Diagnóstico de Samba','Controlador de dominio AD','DNS de Active Directory','Usuarios, grupos y Kerberos','Servidor miembro y Winbind','Cuentas locales de Samba','Configuración de recursos compartidos','Seguridad de archivos y ACL','DFS','Impresión Samba/CUPS','Autenticación Linux NSS/PAM/SSSD','Clientes Linux CIFS','Clientes Windows y GPO','Instalación y replicación de FreeIPA','Entidades y autorización de FreeIPA','Confianza entre FreeIPA y AD','NFSv4, ACL y Kerberos'],
};
const wordsForObjective = (o) => {
  const index = objectives.findIndex((item) => item.id === o.id);
  return objectiveNames[locale]?.[index] ?? o.title;
};

export function shuffled(input, rng = Math.random) {
  const result = [...input];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const normalize = (value) => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g, ' ').replace(/[\s.,;:]+$/u, '');
function isCorrect(q, value) {
  if (q.type === 'fill') return Array.isArray(q.accepted) && q.accepted.some((candidate) => normalize(candidate) === normalize(value));
  return Number(value) === q.answer;
}

export function grade(bank, answers) {
  const groups = {};
  let correct = 0;
  for (const q of bank) {
    const module = q.objective.slice(0, 3);
    const group = groups[module] ??= { total: 0, correct: 0 };
    group.total++;
    if (isCorrect(q, answers[q.id])) { group.correct++; correct++; }
  }
  return { correct, total: bank.length, percent: bank.length ? Math.round(correct / bank.length * 100) : 0, groups };
}

function load() {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return { progress: value.progress && typeof value.progress === 'object' ? value.progress : {}, history: Array.isArray(value.history) ? value.history : [], sessions: Array.isArray(value.sessions) ? value.sessions : [] };
  } catch { return { progress: {}, history: [], sessions: [] }; }
}
let data = typeof document !== 'undefined' ? load() : { progress: {}, history: [], sessions: [] };
function save() { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } }
function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== null) node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}
function button(text, fn) { const node = el('button', text, { type: 'button' }); node.addEventListener('click', fn); return node; }
function exportData() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = el('a', null, { href: url, download: 'lpic3-estudos.json' });
  document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function historyText() {
  if (!data.history.length) return words.emptyHistory;
  return data.history.slice(-10).map((item) => `${item.date}: ${item.correct}/${item.total} (${item.percent}%) — ${item.mode}`).join('\n');
}

function progress(root) {
  root.replaceChildren();
  const status = el('p', '', { role: 'status' });
  root.append(status);
  const update = () => {
    let complete = 0; let weighted = 0;
    for (const objective of objectives) {
      const state = data.progress[objective.id] || {};
      if (state.theory && state.lab) { complete++; weighted += objective.weight; }
    }
    const minutes = data.sessions.reduce((sum, session) => sum + Number(session.minutes || 0), 0);
    status.textContent = `${complete}/20 ${words.complete} · ${Math.round(weighted / 60 * 100)}% ${words.weighted} · ${minutes} ${words.minutes}`;
  };
  for (const objective of objectives) {
    const fieldset = el('fieldset', null);
    fieldset.append(el('legend', `${objective.id} — ${wordsForObjective(objective)} (${objective.weight})`));
    for (const [field, labelText] of [['theory', words.theory], ['lab', words.lab]]) {
      const label = el('label', null); const input = el('input', null, { type: 'checkbox' });
      input.checked = Boolean(data.progress[objective.id]?.[field]);
      input.addEventListener('change', () => {
        (data.progress[objective.id] ??= {})[field] = input.checked;
        const ok = save(); update(); if (!ok) status.textContent += ` · ${words.storageWarn}`;
      });
      label.append(input, document.createTextNode(` ${labelText}`)); fieldset.append(label, document.createElement('br'));
    }
    root.append(fieldset);
  }
  const form = el('form', null); form.append(el('h3', words.register));
  const select = el('select', null, { required: '', 'aria-label': words.goal });
  for (const objective of objectives) select.append(el('option', `${objective.id} ${wordsForObjective(objective)}`, { value: objective.id }));
  const date = el('input', null, { type: 'date', required: '', 'aria-label': words.date });
  const now = new Date(); date.value = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'); date.max = date.value;
  const minutes = el('input', null, { type: 'number', min: '1', max: '1440', required: '', placeholder: words.minutesPlaceholder, 'aria-label': words.mins });
  const note = el('textarea', null, { placeholder: words.notePlaceholder, maxlength: '2000', 'aria-label': words.summary });
  form.append(select, date, minutes, note, el('button', words.save, { type: 'submit' }));
  form.addEventListener('submit', (event) => {
    event.preventDefault(); if (!form.reportValidity()) return;
    data.sessions.push({ objective: select.value, date: date.value, minutes: Number(minutes.value), note: note.value });
    const ok = save(); minutes.value = ''; note.value = ''; update(); if (!ok) status.textContent += ` · ${words.storageWarn}`;
  });
  root.append(form, el('h3', words.history), el('pre', historyText()), button(words.export, exportData)); update();
}

function quiz(root) {
  root.replaceChildren();
  const mode = el('select', null, { 'aria-label': words.practiceMode });
  mode.append(el('option', words.exam, { value: 'exam' }), el('option', words.bank, { value: 'bank' }));
  for (const module of ['301', '302', '303', '304', '305']) mode.append(el('option', `${words.module} ${module}`, { value: module }));
  const start = button(words.start, () => run(mode.value));
  const controls = el('div', null); controls.append(mode, start);
  const output = el('div', null);
  root.append(controls, output, el('h3', words.history), el('pre', historyText()), button(words.export, exportData));

  function run(selectedMode) {
    start.disabled = true; mode.disabled = true; output.replaceChildren();
    let bank;
    if (selectedMode === 'exam') {
      bank = objectives.flatMap((objective) => shuffled(questions.filter((q) => q.objective === objective.id)).slice(0, objective.weight));
      bank = shuffled(bank);
    } else if (selectedMode === 'bank') bank = shuffled(questions);
    else bank = shuffled(questions.filter((q) => q.objective.startsWith(selectedMode)));

    const answers = {}; const orders = new Map();
    for (const q of bank) if (q.type !== 'fill') orders.set(q.id, shuffled(q.choices.map((text, n) => ({ text, n }))));
    const timed = selectedMode !== 'bank';
    const deadline = timed ? Date.now() + (selectedMode === 'exam' ? 90 : Math.ceil(bank.length * 1.5)) * 60000 : null;
    const clock = el('p', '', { role: 'timer', 'aria-label': words.time }); const info = el('p', '');
    const form = el('form', null); let index = 0; let finished = false;
    output.append(clock, info, form);

    function updateInfo() { info.textContent = `${words.question} ${index + 1}/${bank.length} · ${words.answered} ${Object.keys(answers).length}/${bank.length}`; }
    function show() {
      form.replaceChildren(); const q = bank[index]; updateInfo();
      const fieldset = el('fieldset', null); fieldset.append(el('legend', q.question));
      if (q.type === 'fill') {
        const label = el('label', null); label.append(el('span', locale === 'es' ? 'Escribe la respuesta: ' : locale === 'en' ? 'Enter your answer: ' : 'Digite sua resposta: '));
        const input = el('input', null, { type: 'text', name: q.id, autocomplete: 'off', maxlength: '240', 'aria-label': q.question });
        input.value = String(answers[q.id] ?? '');
        input.addEventListener('input', () => { if (input.value) answers[q.id] = input.value; else delete answers[q.id]; updateInfo(); });
        label.append(input); fieldset.append(label);
      } else {
        for (const option of orders.get(q.id)) {
          const label = el('label', null); const radio = el('input', null, { type: 'radio', name: q.id, value: String(option.n) });
          radio.checked = Number(answers[q.id]) === option.n;
          radio.addEventListener('change', () => { answers[q.id] = option.n; updateInfo(); });
          label.append(radio, document.createTextNode(` ${option.text}`)); fieldset.append(label, document.createElement('br'));
        }
      }
      form.append(fieldset);
      const previous = button(words.previous, () => { index--; show(); }); previous.disabled = index === 0;
      const next = button(words.next, () => { index++; show(); }); next.disabled = index === bank.length - 1;
      const jump = el('select', null, { 'aria-label': words.jump });
      bank.forEach((question, n) => jump.append(el('option', `${n + 1}${Object.hasOwn(answers, question.id) ? ' ✓' : ''}`, { value: String(n) })));
      jump.value = String(index); jump.addEventListener('change', () => { index = Number(jump.value); show(); });
      form.append(previous, next, jump, button(words.finish, () => { if (confirm(words.finishAsk)) finish(); }));
    }

    function answerText(q, value) {
      if (q.type === 'fill') return String(value ?? '') || words.blank;
      return q.choices[Number(value)] ?? words.blank;
    }
    function finish() {
      if (finished) return; finished = true; if (timer) clearInterval(timer);
      const score = grade(bank, answers); const modeName = selectedMode === 'exam' ? words.examName : selectedMode === 'bank' ? words.bankName : `${words.module} ${selectedMode}`;
      data.history.push({ ...score, mode: modeName, date: new Date().toISOString() }); const stored = save();
      output.replaceChildren(el('h2', `${words.result}: ${score.correct}/${score.total} (${score.percent}%)`));
      if (!stored) output.append(el('p', words.noStorage));
      for (const [module, result] of Object.entries(score.groups)) output.append(el('p', `${module}: ${result.correct}/${result.total}`));
      for (const q of bank) {
        const details = el('details', null); const value = answers[q.id];
        details.append(el('summary', `${isCorrect(q, value) ? '✓' : '✗'} ${q.objective} — ${q.question}`));
        details.append(el('p', `${words.yourAnswer}: ${answerText(q, value)}`));
        details.append(el('p', `${words.correct}: ${q.type === 'fill' ? q.correctAnswer : q.choices[q.answer]}`));
        const explanation = q.translations?.[locale] ?? explanations[q.id]?.[locale] ?? q.explanation;
        details.append(el('p', `${words.why}: ${explanation}`)); output.append(details);
      }
      output.append(button(words.newTry, () => quiz(root)));
    }
    function tick() {
      if (!timed) { clock.textContent = words.untimed; return; }
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      clock.textContent = `${words.time}: ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
      if (!remaining) finish();
    }
    form.addEventListener('submit', (event) => event.preventDefault()); show(); tick();
    const timer = timed ? setInterval(tick, 1000) : null;
  }
}

if (typeof document !== 'undefined') {
  const progressRoot = document.getElementById('lpic3-progress'); if (progressRoot) progress(progressRoot);
  const quizRoot = document.getElementById('lpic3-quiz'); if (quizRoot) quiz(quizRoot);
}
