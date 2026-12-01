/*
  sl:code-block. The copy button is rendered hidden; this shows it when the Clipboard API is there (browsers only offer
  it in a secure context: HTTPS or localhost), so without JavaScript or without the API there is no button that does
  nothing. A click copies the text of the block. For a moment after, the button shows a check mark (data-copied on
  the button) and the status region says "Copied" (its data-message). Both are cleared before htmx saves the page in
  its history (history.js), so a restored page never shows a check mark nothing will clear.
*/
import {onHistorySave} from '../history.js';

const COPIED_FOR = 2000;

/** The element of the block itself, not of a code block nested in it. */
function own(root, selector) {
  return [...root.querySelectorAll(selector)].find(element => element.closest('.code-block') === root) ?? null;
}

export default function codeBlock() {
  return {
    // Declared, so init() sets them here: Alpine puts a property no scope has on the outermost x-data, where every
    // component nested in that one would share it.
    cleanups: [],
    timer: null,

    init() {
      const root = this.$el;
      const content = own(root, '.code-block-content');
      const button = own(root, '.code-block-copy');
      const status = own(root, '.code-block-status');
      if (!content || !button || !navigator.clipboard?.writeText) {
        return;
      }
      button.hidden = false;

      const reset = () => {
        clearTimeout(this.timer);
        this.timer = null;
        delete button.dataset.copied;
        if (status) {
          status.textContent = '';
        }
      };
      const click = async () => {
        try {
          await navigator.clipboard.writeText(content.textContent);
        } catch (error) {
          // Refused (no permission, or the document lost the focus): nothing was copied, so nothing to show.
          return;
        }
        reset();
        button.dataset.copied = 'true';
        if (status) {
          status.textContent = status.dataset.message ?? '';
        }
        this.timer = setTimeout(reset, COPIED_FOR);
      };
      const cleanups = [reset];
      const listen = (target, type, handler) => {
        target.addEventListener(type, handler);
        cleanups.push(() => target.removeEventListener(type, handler));
      };
      listen(button, 'click', click);
      onHistorySave(listen, reset);
      this.cleanups = cleanups;
    },

    destroy() {
      this.cleanups?.forEach(cleanup => cleanup());
    },
  };
}
