(function () {
  'use strict';

  var isEmbed = new URLSearchParams(window.location.search).get('embed') === '1';
  if (isEmbed) {
    document.documentElement.classList.add('embed-mode');
  }

  function sendHeight() {
    if (!isEmbed || window.parent === window) return;
    var page = document.querySelector('.page');
    var height = page
      ? page.getBoundingClientRect().height
      : document.body.getBoundingClientRect().height;
    window.parent.postMessage({
      type: 'momyouneedthis-embed-height',
      height: height
    }, '*');
  }

  function setStatus(status, message) {
    if (status) status.textContent = message;
  }

  async function copyCode(button) {
    var code = document.getElementById(button.dataset.copyTarget);
    var status = document.getElementById(button.dataset.statusTarget);
    if (!code) return;

    try {
      if (!navigator.clipboard || !window.isSecureContext) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(code.value);
      setStatus(status, 'Embed code copied.');
    } catch (error) {
      code.focus();
      code.select();
      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (fallbackError) {
        copied = false;
      }
      setStatus(
        status,
        copied
          ? 'Embed code copied.'
          : 'The code is selected. Press Ctrl+C or Command+C to copy it.'
      );
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-copy-target]').forEach(function (button) {
      button.addEventListener('click', function () {
        copyCode(button);
      });
    });

    if (!isEmbed) return;
    sendHeight();
    window.addEventListener('load', sendHeight);
    window.addEventListener('resize', sendHeight);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sendHeight);
    }
    if ('ResizeObserver' in window && document.body) {
      new ResizeObserver(sendHeight).observe(document.body);
    }
  });
})();
