import { getSettings } from '@/lib/storage';
import { defineContentScript } from '#imports';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    let floatingIcon: HTMLElement | null = null;
    let currentTarget: HTMLElement | null = null;
    let isProcessing = false;

    // Create floating icon
    function createFloatingIcon() {
      const icon = document.createElement('div');
      icon.id = 'grammar-assistant-icon';
      icon.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      `;
      icon.style.cssText = `
        position: absolute;
        width: 28px;
        height: 28px;
        background: #3b82f6;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 2147483647;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        transition: transform 0.15s, background 0.15s;
        color: white;
      `;
      icon.addEventListener('mouseenter', () => {
        icon.style.transform = 'scale(1.1)';
        icon.style.background = '#2563eb';
      });
      icon.addEventListener('mouseleave', () => {
        icon.style.transform = 'scale(1)';
        icon.style.background = '#3b82f6';
      });
      icon.addEventListener('click', handleIconClick);
      document.body.appendChild(icon);
      return icon;
    }

    // Position icon near text field
    function positionIcon(target: HTMLElement) {
      if (!floatingIcon) return;
      const rect = target.getBoundingClientRect();
      floatingIcon.style.top = `${window.scrollY + rect.top + 4}px`;
      floatingIcon.style.left = `${window.scrollX + rect.right - 36}px`;
      floatingIcon.style.display = 'flex';
    }

    // Hide icon
    function hideIcon() {
      if (floatingIcon) {
        floatingIcon.style.display = 'none';
      }
    }

    // Check if element is editable
    function isEditable(el: Element): el is HTMLElement {
      if (el instanceof HTMLTextAreaElement) return true;
      if (el instanceof HTMLInputElement && el.type === 'text') return true;
      if ((el as HTMLElement).isContentEditable) return true;
      return false;
    }

    // Get text from element
    function getText(el: HTMLElement): string {
      if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
        return el.value;
      }
      return el.innerText || el.textContent || '';
    }

    // Set text to element
    function setText(el: HTMLElement, text: string) {
      if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
        el.value = text;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (el.isContentEditable) {
        el.innerText = text;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    // Handle icon click
    async function handleIconClick(e: Event) {
      e.preventDefault();
      e.stopPropagation();
      if (!currentTarget || isProcessing) return;
      await correctGrammar(currentTarget);
    }

    // Correct grammar
    async function correctGrammar(target: HTMLElement) {
      const text = getText(target);
      if (!text.trim()) return;

      isProcessing = true;
      showLoading();

      try {
        const response = await browser.runtime.sendMessage({
          type: 'CORRECT_GRAMMAR',
          text,
        });

        if (response.error) {
          showToast(response.error, 'error');
        } else if (response.corrected && response.corrected !== text) {
          setText(target, response.corrected);
          showToast('Text corrected!', 'success');
        } else {
          showToast('No corrections needed', 'info');
        }
      } catch (error) {
        showToast('Failed to correct text', 'error');
      } finally {
        isProcessing = false;
        hideLoading();
      }
    }

    // Show loading state
    function showLoading() {
      if (!floatingIcon) return;
      floatingIcon.innerHTML = `
        <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; animation: spin 1s linear infinite;">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="31.4 31.4" />
        </svg>
        <style>@keyframes spin { to { transform: rotate(360deg); } }</style>
      `;
    }

    // Hide loading state
    function hideLoading() {
      if (!floatingIcon) return;
      floatingIcon.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      `;
    }

    // Show toast notification
    function showToast(message: string, type: 'success' | 'error' | 'info') {
      const colors = {
        success: '#22c55e',
        error: '#ef4444',
        info: '#3b82f6',
      };

      const toast = document.createElement('div');
      toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-family: system-ui, sans-serif;
        font-size: 14px;
        z-index: 2147483647;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
      `;
      toast.textContent = message;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `;
      toast.appendChild(style);
      document.body.appendChild(toast);

      setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    // Initialize
    async function init() {
      const settings = await getSettings();
      if (!settings.showIcon) return;

      floatingIcon = createFloatingIcon();
      hideIcon();

      // Listen for focus on editable elements
      document.addEventListener('focusin', (e) => {
        const target = e.target as Element;
        if (isEditable(target)) {
          currentTarget = target;
          positionIcon(target);
        }
      });

      document.addEventListener('focusout', (e) => {
        const related = (e as FocusEvent).relatedTarget as Element | null;
        if (related?.id === 'grammar-assistant-icon') return;
        setTimeout(() => {
          if (document.activeElement?.id !== 'grammar-assistant-icon') {
            hideIcon();
            currentTarget = null;
          }
        }, 150);
      });

      // Listen for keyboard shortcut trigger from background
      browser.runtime.onMessage.addListener((message) => {
        if (message.type === 'TRIGGER_CORRECTION') {
          const activeElement = document.activeElement;
          if (activeElement && isEditable(activeElement)) {
            correctGrammar(activeElement);
          }
        }
      });
    }

    init();
  },
});
