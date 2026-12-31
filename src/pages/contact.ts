import { site } from '../data/site';

export function contactHtml(): string {
  const subject = encodeURIComponent('Project enquiry');
  return `
    <section class="page page--contact">
      <h1 class="sr-only">Contact Tural Nazarlou</h1>
      <div class="contact">
        <p class="eyebrow" data-reveal>Start a conversation</p>
        <p class="contact__lead" data-reveal>Have a project, an idea,<br>or just want to say hello?</p>
        <a class="contact__email" href="mailto:${site.email}" data-reveal data-cursor="view">
          <span>${site.email}</span>
          <span class="contact__email-arrow" aria-hidden="true">↗</span>
        </a>
        <p class="contact__note" data-reveal>I reply to every thoughtful message within two working days.</p>
        <div class="contact__actions" data-reveal>
          <button type="button" class="btn-line" data-copy-email="${site.email}">Copy email</button>
          <a class="btn-line" href="mailto:${site.email}?subject=${subject}">Start a brief <span aria-hidden="true">↗</span></a>
          <span class="sr-only" role="status" aria-live="polite" data-copy-status></span>
        </div>
        <p class="contact__status" data-reveal><span class="status-dot" aria-hidden="true"></span>${site.availability}</p>
      </div>
    </section>
  `;
}

function legacyCopy(text: string): boolean {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let succeeded = false;
  try {
    succeeded = document.execCommand('copy');
  } catch {
    succeeded = false;
  }
  area.remove();
  return succeeded;
}

export function mountContact(root: HTMLElement): void {
  const button = root.querySelector<HTMLButtonElement>('[data-copy-email]');
  const status = root.querySelector<HTMLElement>('[data-copy-status]');
  if (!button) return;

  const initialLabel = button.textContent ?? 'Copy email';
  let timer = 0;

  button.addEventListener('click', async () => {
    const email = button.dataset.copyEmail ?? '';
    let copied = false;

    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = legacyCopy(email);
    }

    button.textContent = copied ? 'Copied ✓' : 'Copy failed';
    if (status) {
      status.textContent = copied
        ? 'Email address copied to clipboard.'
        : 'Could not copy automatically. Please select the address manually.';
    }

    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = initialLabel;
      if (status) status.textContent = '';
    }, 2200);
  });
}
