/**
 * NutriSense — AI Chat Module
 */
import { chatWithNutritionist, resetChatSession } from '../services/gemini.js';
import { getUserProfile, getTodayNutrition, saveChatMessages, loadChatMessages } from '../services/firebase.js';
import { sanitizeInput } from '../utils/security.js';
import { sanitizeForDisplay } from '../utils/security.js';
import { showToast } from '../utils/helpers.js';
import { announce } from '../utils/accessibility.js';

let messages = [];

export async function initChat() {
  const sendBtn = document.getElementById('btn-chat-send');
  const input = document.getElementById('chat-input');
  const voiceBtn = document.getElementById('btn-chat-voice');

  if (sendBtn) sendBtn.addEventListener('click', sendMessage);
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    // Auto-resize
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });
  }

  // Voice input for chat
  if (voiceBtn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { voiceBtn.style.display = 'none'; return; }
    let rec = null;
    voiceBtn.addEventListener('click', () => {
      if (rec) { rec.stop(); rec = null; voiceBtn.textContent = '🎤'; return; }
      rec = new SR(); rec.lang = 'en-IN'; rec.continuous = false; rec.interimResults = true;
      voiceBtn.textContent = '🔴';
      rec.onresult = (e) => { if (input) input.value = Array.from(e.results).map(r => r[0].transcript).join(''); };
      rec.onend = () => { rec = null; voiceBtn.textContent = '🎤'; if (input?.value.trim()) sendMessage(); };
      rec.onerror = () => { rec = null; voiceBtn.textContent = '🎤'; };
      rec.start();
    });
  }

  // Suggestion chips
  document.querySelectorAll('.chip-suggestion').forEach(chip => {
    chip.addEventListener('click', () => {
      const msg = chip.dataset.message;
      if (input) input.value = msg;
      sendMessage();
    });
  });

  // Load saved messages
  try {
    const saved = await loadChatMessages();
    if (saved.length) { messages = saved; renderMessages(); }
  } catch { /* ignore */ }
}

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input?.value.trim();
  if (!text) return;

  const sanitized = sanitizeInput(text);
  input.value = '';
  input.style.height = 'auto';

  // Hide suggestions after first message
  const suggestions = document.getElementById('chat-suggestions');
  if (suggestions) suggestions.style.display = 'none';

  // Add user message
  messages.push({ role: 'user', content: sanitized, time: new Date().toISOString() });
  renderMessages();
  scrollToBottom();

  // Show typing indicator
  showTyping(true);

  try {
    const [profile, todayData] = await Promise.all([getUserProfile(), getTodayNutrition()]);
    const context = {
      name: profile?.displayName || 'User',
      age: profile?.age, goals: profile?.goals,
      dietaryPrefs: profile?.dietaryPrefs, allergies: profile?.allergies,
      todayCalories: todayData?.calories || 0, todayProtein: todayData?.protein || 0
    };

    const response = await chatWithNutritionist(sanitized, context);
    showTyping(false);

    messages.push({ role: 'assistant', content: response, time: new Date().toISOString() });
    renderMessages();
    scrollToBottom();
    announce('New message from AI nutritionist');

    // Save chat history
    saveChatMessages(messages).catch(() => {});
  } catch (error) {
    showTyping(false);
    showToast(error.message || 'Chat error', 'error');
  }
}

function renderMessages() {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  // Keep the welcome message, add user/assistant messages
  const welcome = container.querySelector('.chat-message.assistant');
  container.innerHTML = '';
  if (messages.length === 0 && welcome) { container.appendChild(welcome); return; }

  for (const msg of messages) {
    const div = document.createElement('div');
    div.className = `chat-message ${msg.role} animate-fade-in-up`;
    div.innerHTML = `
      <div class="chat-message-avatar">${msg.role === 'assistant' ? '🥗' : '👤'}</div>
      <div class="chat-message-content">
        <div>${formatChatContent(msg.content)}</div>
        <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:var(--space-2)">${formatTime(msg.time)}</div>
      </div>`;
    container.appendChild(div);
  }
}

function formatChatContent(text) {
  if (!text) return '';
  let html = sanitizeForDisplay(text);
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Line breaks
  html = html.replace(/\n/g, '<br>');
  // Numbered lists
  html = html.replace(/(\d+)\.\s/g, '<br>$1. ');
  return html;
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function showTyping(show) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const existing = container.querySelector('.typing-indicator');
  if (existing) existing.remove();
  if (show) {
    const div = document.createElement('div');
    div.className = 'chat-message assistant typing-indicator';
    div.innerHTML = `<div class="chat-message-avatar">🥗</div>
      <div class="chat-message-content" style="display:flex;gap:4px;padding:var(--space-3)">
        <span class="spinner" style="width:16px;height:16px;border-width:2px"></span>
        <span style="color:var(--text-muted);font-size:var(--text-sm)">Thinking...</span>
      </div>`;
    container.appendChild(div);
    scrollToBottom();
  }
}

function scrollToBottom() {
  const container = document.getElementById('chat-messages');
  if (container) setTimeout(() => container.scrollTop = container.scrollHeight, 100);
}
