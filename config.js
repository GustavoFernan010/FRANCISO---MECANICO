// config.js
// Configurações centrais do agente Francisco.
// Separado do script.js pra facilitar ajustes sem mexer na lógica do chat.

const CONFIG = {
    API_URL: 'https://openrouter.ai/api/v1/chat/completions',
  
    // "openrouter/free" é o Roteador Grátis da OpenRouter: ele escolhe
    // automaticamente um modelo grátis disponível no momento, em vez de
    // depender de um slug fixo (que pode sumir do catálogo sem aviso).
    DEFAULT_MODEL: 'openrouter/free',
  
    MODELS: [
      { value: 'openrouter/free', label: 'Roteador Grátis (recomendado)' },
      { value: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B (Grátis)' },
      { value: 'mistralai/mistral-7b-instruct:free', label: 'Mistral 7B (Grátis)' },
      { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Pago)' },
    ],
  
    MAX_TOKENS: 600,
    TEMPERATURE: 0.6,
    HISTORY_LIMIT: 14, // nº de mensagens (usuário+agente) mantidas no contexto
  
    STORAGE_KEYS: {
      apiKey: 'francisco-agent-api-key',
      systemPrompt: 'francisco-agent-system-prompt',
      model: 'francisco-agent-model',
    },
  
    SITE_TITLE: 'Francisco IA - Consultor de Veiculos',
  };