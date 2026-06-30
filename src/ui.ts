import { CONFIG } from './config.js';

const STYLES = `
  .cph-button {
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 15px;
    font-size: 14px;
    border-radius: 4px;
    color: white;
    border: none;
    cursor: pointer;
    margin-left: 12px;
  }
  .cph-button.blue {
    background: #1890ff;
  }
  .cph-button.green {
    background: #52c41a;
  }
  .cph-button:hover {
    opacity: 0.8;
  }

  .bh-settings-btn {
    position: fixed;
    top: 70px;
    right: 20px;
    background: #1890ff;
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: move;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    z-index: 9999;
    user-select: none;
    font-size: 20px;
  }

  .bh-settings-panel {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    width: 400px;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    z-index: 10000;
    padding: 20px;
    display: none;
  }

  .bh-settings-panel h3 {
    margin-top: 0;
    margin-bottom: 20px;
    font-size: 18px;
    color: #333;
  }

  .bh-settings-panel label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #555;
  }

  .bh-settings-panel input {
    width: 100%;
    padding: 8px;
    margin-bottom: 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-sizing: border-box;
  }

  .bh-settings-panel .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .bh-settings-panel button {
    padding: 8px 15px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .bh-settings-panel button.save {
    background: #1890ff;
    color: white;
  }

  .bh-settings-panel button.cancel {
    background: #f5f5f5;
    color: #333;
  }

  .bh-toast {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    z-index: 10001;
    padding: 20px;
    min-width: 300px;
    max-width: 400px;
    text-align: center;
    animation: bhToastFadeIn 0.2s ease;
  }

  @keyframes bhToastFadeIn {
    from {
      opacity: 0;
      transform: translate(-50%, -48%);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
  }

  .bh-toast-content {
    margin-bottom: 20px;
    color: #333;
    white-space: pre-line;
  }

  .bh-toast-button {
    display: inline-block;
    padding: 8px 16px;
    background: #1890ff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
  }

  .bh-toast-button:hover {
    background: #40a9ff;
  }
`;

export function injectStyles(): void {
  const style = document.createElement('style');
  style.textContent = STYLES;
  document.head.appendChild(style);
}

export function showToast(message: string, duration = 3000): void {
  const existingToast = document.querySelector('.bh-toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.className = 'bh-toast';

  const content = document.createElement('div');
  content.className = 'bh-toast-content';
  content.textContent = message;

  const button = document.createElement('button');
  button.className = 'bh-toast-button';
  button.textContent = '确定';
  button.onclick = () => toast.remove();

  toast.appendChild(content);
  toast.appendChild(button);
  document.body.appendChild(toast);

  const closeToast = (e: MouseEvent) => {
    if (!toast.contains(e.target as Node)) {
      toast.remove();
      document.removeEventListener('mousedown', closeToast);
    }
  };
  document.addEventListener('mousedown', closeToast);

  if (duration > 0) {
    setTimeout(() => {
      if (document.body.contains(toast)) {
        toast.remove();
      }
    }, duration);
  }
}

export function createButton(text: string, className: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = text;
  button.className = `cph-button ${className}`;
  button.onclick = onClick;
  return button;
}

export function createSettingsElements(): void {
  const settingsBtn = document.createElement('div');
  settingsBtn.className = 'bh-settings-btn';
  settingsBtn.innerHTML = '⚙️';
  settingsBtn.title = 'Better Hetao 设置';

  const settingsPanel = document.createElement('div');
  settingsPanel.className = 'bh-settings-panel';
  settingsPanel.innerHTML = `
    <h3>Better Hetao 设置</h3>
    <label for="bh-authorization">Authorization 令牌:</label>
    <input type="text" id="bh-authorization" placeholder="请输入 authorization 令牌...">
    <div class="buttons">
      <button class="cancel">取消</button>
      <button class="save">保存</button>
    </div>
  `;

  document.body.appendChild(settingsBtn);
  document.body.appendChild(settingsPanel);

  const savedAuth = GM_getValue<string>('authorization', '');
  const authInput = document.getElementById('bh-authorization') as HTMLInputElement | null;
  if (authInput) authInput.value = savedAuth;

  let isDragging = false;
  let hasDragged = false;
  let offsetX = 0;
  let offsetY = 0;
  let startX = 0;
  let startY = 0;

  settingsBtn.addEventListener('mousedown', (e) => {
    isDragging = true;
    hasDragged = false;
    const rect = settingsBtn.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    startX = e.clientX;
    startY = e.clientY;
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    if (Math.abs(e.clientX - startX) > 5 || Math.abs(e.clientY - startY) > 5) {
      hasDragged = true;
    }

    const x = e.clientX - offsetX;
    const y = e.clientY - offsetY;
    const maxX = window.innerWidth - settingsBtn.offsetWidth;
    const maxY = window.innerHeight - settingsBtn.offsetHeight;

    settingsBtn.style.left = `${Math.max(0, Math.min(x, maxX))}px`;
    settingsBtn.style.top = `${Math.max(0, Math.min(y, maxY))}px`;
    settingsBtn.style.right = 'auto';
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });

  settingsBtn.addEventListener('click', () => {
    if (!hasDragged) {
      settingsPanel.style.display = 'block';
    }
    hasDragged = false;
  });

  const saveButton = settingsPanel.querySelector('button.save');
  saveButton?.addEventListener('click', () => {
    const authorization = (document.getElementById('bh-authorization') as HTMLInputElement | null)?.value ?? '';
    GM_setValue('authorization', authorization);
    settingsPanel.style.display = 'none';
    showToast('设置已保存');
  });

  const cancelButton = settingsPanel.querySelector('button.cancel');
  cancelButton?.addEventListener('click', () => {
    const authInput = document.getElementById('bh-authorization') as HTMLInputElement | null;
    if (authInput) authInput.value = GM_getValue<string>('authorization', '');
    settingsPanel.style.display = 'none';
  });

  document.addEventListener('mousedown', (e) => {
    if (!settingsPanel.contains(e.target as Node) && e.target !== settingsBtn) {
      settingsPanel.style.display = 'none';
    }
  });
}
