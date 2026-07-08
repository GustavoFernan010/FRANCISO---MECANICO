// script.js
let conversationHistory = [];

const el = {
  apiKey: document.getElementById('apiKey'),
  modelSelect: document.getElementById('modelSelect'),
  systemPrompt: document.getElementById('systemPrompt'),
  savePrompt: document.getElementById('savePrompt'),
  resetPrompt: document.getElementById('resetPrompt'),
  chatMessages: document.getElementById('chatMessages'),
  typingIndicator: document.getElementById('typingIndicator'),
  userInput: document.getElementById('userInput'),
  statusLight: document.getElementById('statusLight'),
};

function init(){
  // Popular seletor de modelos a partir do config.js
  CONFIG.MODELS.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m.value;
    opt.textContent = m.label;
    el.modelSelect.appendChild(opt);
  });

  const savedModel = localStorage.getItem(CONFIG.STORAGE_KEYS.model);
  el.modelSelect.value = savedModel && CONFIG.MODELS.some(m => m.value === savedModel)
    ? savedModel
    : CONFIG.DEFAULT_MODEL;

  el.apiKey.value = localStorage.getItem(CONFIG.STORAGE_KEYS.apiKey) || '';
  el.systemPrompt.value = localStorage.getItem(CONFIG.STORAGE_KEYS.systemPrompt) || DEFAULT_SYSTEM_PROMPT;

  el.apiKey.addEventListener('change', () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.apiKey, el.apiKey.value.trim());
  });
  el.modelSelect.addEventListener('change', () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.model, el.modelSelect.value);
  });
  el.savePrompt.addEventListener('click', () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.systemPrompt, el.systemPrompt.value.trim());
    appendMessage('Prompt do sistema salvo neste navegador.', 'agent');
  });
  el.resetPrompt.addEventListener('click', () => {
    el.systemPrompt.value = DEFAULT_SYSTEM_PROMPT;
    localStorage.setItem(CONFIG.STORAGE_KEYS.systemPrompt, DEFAULT_SYSTEM_PROMPT);
    appendMessage('Prompt do sistema restaurado ao padrão.', 'agent');
  });
}

async function sendMessage(){
  const apiKey = el.apiKey.value.trim();
  const systemPrompt = el.systemPrompt.value.trim() || DEFAULT_SYSTEM_PROMPT;
  const selectedModel = el.modelSelect.value;
  const userText = el.userInput.value.trim();

  if (!userText) return;
  if (!apiKey){
    alert('Por favor, insira sua chave da API do OpenRouter na barra lateral para testar.');
    return;
  }

  appendMessage(userText, 'user');
  el.userInput.value = '';

  if (conversationHistory.length === 0){
    conversationHistory.push({ role: 'system', content: systemPrompt });
  } else {
    conversationHistory[0].content = systemPrompt;
  }
  conversationHistory.push({ role: 'user', content: userText });
  trimHistory();

  setBusy(true);
  el.typingIndicator.style.display = 'block';
  scrollToBottom();

  try {
    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.href,
        'X-Title': CONFIG.SITE_TITLE,
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: conversationHistory,
        temperature: CONFIG.TEMPERATURE,
        max_tokens: CONFIG.MAX_TOKENS,
      }),
    });

    const data = await response.json();
    el.typingIndicator.style.display = 'none';

    if (data.choices && data.choices[0]){
      const reply = data.choices[0].message.content;
      appendMessage(reply, 'agent');
      conversationHistory.push({ role: 'assistant', content: reply });
    } else {
      console.error('Erro retornado pela API:', data);
      appendMessage(buildErrorMessage(response.status, data), 'agent');
    }
  } catch (error) {
    el.typingIndicator.style.display = 'none';
    console.error(error);
    appendMessage('Erro de conexão. Verifique sua internet ou se o site está sendo aberto via http/https (não abra o arquivo direto com duplo clique).', 'agent');
  } finally {
    setBusy(false);
  }
}

function buildErrorMessage(status, data){
  const base = `Erro ${status}. `;
  switch (status){
    case 401: return base + 'Chave da API inválida ou desabilitada.';
    case 402: return base + 'Sem créditos para este modelo pago. Escolha um modelo (Grátis) ou adicione créditos na OpenRouter.';
    case 404: return base + 'Modelo não encontrado no momento. Tente o "Roteador Grátis" na barra lateral.';
    case 429: return base + 'Limite de requisições atingido. Aguarde um pouco ou troque de modelo.';
    default: return base + (data?.error?.message || 'Verifique sua chave ou tente mudar o modelo na barra lateral.');
  }
}

function appendMessage(text, sender){
  const div = document.createElement('div');
  div.classList.add('message', sender);
  div.innerText = text;
  el.chatMessages.insertBefore(div, el.typingIndicator);
  scrollToBottom();
}

function setBusy(isBusy){
  el.statusLight.style.animationDuration = isBusy ? '0.6s' : '1.6s';
}

function trimHistory(){
  if (conversationHistory.length > CONFIG.HISTORY_LIMIT){
    const system = conversationHistory[0];
    conversationHistory = [system, ...conversationHistory.slice(-(CONFIG.HISTORY_LIMIT - 1))];
  }
}

function scrollToBottom(){
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

function handleKeyPress(event){
  if (event.key === 'Enter') sendMessage();
}

init();