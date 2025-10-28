/* script.js — versão corrigida (embaralhamento real e envio funcional) */

const quiz = [
  { q: 'O que significa a sigla HIV?', o: ['Hepatite Imunológica Viral','Vírus da Imunodeficiência Humana','Vírus de Infecção Hemática','Herpes Imunológica Viral'], a:1 },
  { q: 'Qual célula do sistema imunológico é o principal alvo do HIV?', o: ['Neutrófilos','Linfócitos B','Linfócitos T CD4','Plaquetas'], a:2 },
  { q: 'A ausência de tratamento adequado pode levar o portador do HIV a desenvolver:', o: ['Hepatite C','AIDS','Tuberculose','Pneumonia bacteriana'], a:1 },
  { q: 'Qual é a principal forma de transmissão do HIV?', o: ['Tosse e espirro','Contato com saliva','Relações sexuais desprotegidas','Picada de insetos'], a:2 },
  { q: 'O que ocorre durante a transcrição reversa no ciclo replicativo do HIV?', o: ['O DNA viral é convertido em RNA','O RNA viral é convertido em DNA','O vírus se liga à célula CD8','O DNA do hospedeiro é destruído'], a:1 },
  { q: 'A enzima responsável por integrar o DNA viral ao DNA humano é:', o: ['Transcriptase reversa','Protease','Integrase','Helicase'], a:2 },
  { q: 'Qual fase clínica do HIV é caracterizada por ausência de sintomas?', o: ['Fase aguda','Fase sintomática','Fase terminal','Fase assintomática'], a:3 },
  { q: 'Qual exame é usado para confirmar o diagnóstico do HIV?', o: ['Teste rápido','ELISA','Western Blot','Teste de urina'], a:2 },
  { q: 'A Terapia Antirretroviral (TARV) tem como principal objetivo:', o: ['Eliminar completamente o vírus do corpo','Reduzir a carga viral e impedir a replicação do vírus','Substituir as células CD4 destruídas','Estimular o sistema imunológico de forma natural'], a:1 },
  { q: 'Segundo o princípio “Indetectável = Intransmissível”, isso significa que:', o: ['O vírus é eliminado do corpo após o tratamento','Pessoas com carga viral indetectável não transmitem o HIV','O HIV se torna inativo permanentemente','O tratamento impede novos casos de infecção no mundo'], a:1 }
];

// === Referências DOM ===
const startBtn = document.getElementById('startBtn');
const helpBtn = document.getElementById('helpBtn');
const welcome = document.getElementById('welcome');
const nameSection = document.getElementById('nameSection');
const nameForm = document.getElementById('nameForm');
const nameInput = document.getElementById('nameInput');
const backBtn = document.getElementById('backBtn');
const quizSection = document.getElementById('quiz');
const finalSection = document.getElementById('final');
const finalForm = document.getElementById('scoreForm');
const qNum = document.getElementById('qNum');
const qTotal = document.getElementById('qTotal');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const timerEl = document.getElementById('timer');
const progressEl = document.getElementById('progress');
const feedbackEl = document.getElementById('feedback');
const scoreEl = document.getElementById('score');
const nextBtn = document.getElementById('nextBtn');
const quitBtn = document.getElementById('quitBtn');
const retryBtn = document.getElementById('retryBtn');
const finalText = document.getElementById('finalText');

// Áudio
const sndCorrect = document.getElementById('snd-correct');
const sndWrong = document.getElementById('snd-wrong');
const sndTick = document.getElementById('snd-tick');
const sndEnd = document.getElementById('snd-end');

// Estado
let index = 0;
let score = 0;
let timeLeft = 20;
let timerInterval = null;
let answered = false;
let playerName = '';

qTotal.textContent = quiz.length;

// === Funções ===
function shuffleOptions(arr){
  const idx = arr.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [idx[i],idx[j]] = [idx[j],idx[i]];
  }
  return idx;
}

// === Fluxo inicial ===
startBtn.addEventListener('click', ()=>{
  welcome.style.display = 'none';
  nameSection.style.display = 'block';
  nameInput.focus();
});

backBtn.addEventListener('click', ()=>{
  nameSection.style.display = 'none';
  welcome.style.display = 'block';
});

nameForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  playerName = nameInput.value.trim();
  if(playerName === ''){
    alert('Por favor, digite seu nome para começar.');
    return;
  }
  nameSection.style.display = 'none';
  quizSection.style.display = 'block';
  renderQuestion();
});

helpBtn.addEventListener('click', ()=>{
  alert('Instruções:\n- 20 segundos por pergunta.\n- Últimos 5s tocam alerta.\n- Se errar, mostraremos a resposta correta.\n- Use teclado: A/B/C/D ou N para próxima.');
});

quitBtn.addEventListener('click', ()=>{
  if(confirm('Deseja sair do quiz?')) location.reload();
});

retryBtn.addEventListener('click', ()=>{
  index = 0; score = 0; timeLeft = 20;
  quizSection.style.display = 'block';
  finalSection.style.display = 'none';
  renderQuestion();
});

// === Renderização da pergunta ===
function renderQuestion(){
  if(index >= quiz.length){
    finishQuiz();
    return;
  }

  const q = quiz[index];
  const shuffledIndices = shuffleOptions(q.o);
  const correctIndex = shuffledIndices.indexOf(q.a);

  answered = false;
  timeLeft = 20;
  feedbackEl.textContent = '';
  qNum.textContent = index + 1;
  questionEl.textContent = q.q;
  scoreEl.textContent = score;
  optionsEl.innerHTML = '';

  shuffledIndices.forEach((originalIndex, i)=>{
    const opt = q.o[originalIndex];
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.setAttribute('data-index', i);
    btn.innerHTML = `<span class="label">${String.fromCharCode(97+i)}</span><div style="flex:1">${opt}</div>`;
    btn.addEventListener('click', ()=>selectOption(i, btn, correctIndex, q.o[q.a]));
    li.appendChild(btn);
    optionsEl.appendChild(li);
  });

  nextBtn.style.display = 'none';
  updateTimerDisplay();
  startTimer();
}

function startTimer(){
  clearInterval(timerInterval);
  progressEl.style.width = '100%';
  timerInterval = setInterval(()=>{
    timeLeft--;
    updateTimerDisplay();
    if(timeLeft <= 5 && timeLeft > 0){
      try{ sndTick.currentTime = 0; sndTick.play(); }catch(e){}
    }
    if(timeLeft <= 0){
      clearInterval(timerInterval);
      showCorrectAfterTimeout();
    }
  }, 1000);
}

function updateTimerDisplay(){
  timerEl.textContent = `⏰ ${timeLeft}s`;
  const pct = (timeLeft/20)*100;
  progressEl.style.width = pct + '%';
}

function selectOption(selectedIndex, btn, correctIndex, correctText){
  if(answered) return;
  answered = true;
  clearInterval(timerInterval);

  const buttons = optionsEl.querySelectorAll('button');
  buttons.forEach(b=>{ b.classList.add('disabled'); b.disabled = true; });

  if(selectedIndex === correctIndex){
    btn.classList.add('option-correct');
    feedbackEl.textContent = 'Resposta correta! ✅';
    score++;
    scoreEl.textContent = score;
    try{ sndCorrect.currentTime = 0; sndCorrect.play(); }catch(e){}
  } else {
    btn.classList.add('option-wrong');
    const correctBtn = optionsEl.querySelector(`button[data-index='${correctIndex}']`);
    if(correctBtn) correctBtn.classList.add('option-correct');
    feedbackEl.textContent = `Resposta incorreta. A resposta certa é: "${correctText}".`;
    try{ sndWrong.currentTime = 0; sndWrong.play(); }catch(e){}
  }

  nextBtn.textContent = (index === quiz.length - 1) ? 'Finalizar' : 'Próxima';
  nextBtn.style.display = 'inline-block';
}

function showCorrectAfterTimeout(){
  answered = true;
  const q = quiz[index];
  const shuffledIndices = shuffleOptions(q.o);
  const correctIndex = shuffledIndices.indexOf(q.a);
  const correctBtn = optionsEl.querySelector(`button[data-index='${correctIndex}']`);
  if(correctBtn) correctBtn.classList.add('option-correct');
  feedbackEl.textContent = `Tempo esgotado. A resposta certa é: "${q.o[q.a]}".`;
  try{ sndWrong.currentTime = 0; sndWrong.play(); }catch(e){}
  nextBtn.textContent = (index === quiz.length - 1) ? 'Finalizar' : 'Próxima';
  nextBtn.style.display = 'inline-block';
}

nextBtn.addEventListener('click', ()=>{
  index++;
  if(index < quiz.length) renderQuestion();
  else finishQuiz();
});

function finishQuiz(){
  clearInterval(timerInterval);
  quizSection.style.display = 'none';
  finalSection.style.display = 'block';
  finalText.textContent = `${playerName}, você acertou ${score} de ${quiz.length} perguntas!`;
  try{ sndEnd.currentTime = 0; sndEnd.play(); }catch(e){}

  const formNameInput = document.getElementById('formPlayerName');
  const formScoreInput = document.getElementById('formPlayerScore');
  if(formNameInput && formScoreInput){
    formNameInput.value = playerName;
    formScoreInput.value = `${score} de ${quiz.length}`;
  }
}

/*
 * Esta função "escuta" o envio do formulário
 */
finalForm.addEventListener('submit', (e) => {
  // 1. Impede que a página recarregue (o comportamento padrão)
  e.preventDefault();

  // 2. Pega o botão e mostra "Salvando..."
  const submitButton = finalForm.querySelector('button[type="submit"]');
  submitButton.textContent = "Salvando...";
  submitButton.disabled = true;

  // 3. Pega os dados dos campos ocultos (que 'finishQuiz' já preencheu)
  const data = {
    nome: document.getElementById('formPlayerName').value,
    pontuacao: document.getElementById('formPlayerScore').value
  };

  // 4. Cole a URL do seu Apps Script aqui
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby_c1uPegu2ulAdvFi_CP7t4n3AYG6H7wqJoYB43SMjBS1Yt3BlaVB4Zg7fC2DLNigv/exec";

  // 5. Envia os dados para o Google Sheets
  fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors', // Importante para Apps Script
    cache: 'no-cache',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  })
  // script.js (Opção 1)
  .then(() => {
    // 6. Deu certo! Em vez de redirecionar,
    //    apenas atualize o texto do botão.
    submitButton.textContent = "Salvo com Sucesso! ✅";
    // O botão já foi desativado (submitButton.disabled = true)
    // na linha 246, então está perfeito.
  })
  .catch((error) => {
    // 7. Deu erro
    alert("Erro ao salvar pontuação: " + error);
    submitButton.textContent = "Salvar minha Pontuação";
    submitButton.disabled = false;
  });
});

document.addEventListener('DOMContentLoaded', ()=>{
  qTotal.textContent = quiz.length;
});
