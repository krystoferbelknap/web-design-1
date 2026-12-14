/* Interactive community news panel — desktop and mobile */

(() => {
  const section = document.querySelector('.community-section');
  if (!section) return;

  const tablist = section.querySelector('.update-list[role="tablist"]');
  if (!tablist) return;

  const tabs = Array.from(
    tablist.querySelectorAll('[role="tab"]')
  );

  if (!tabs.length) return;

  const mobile = window.matchMedia('(max-width: 60rem)');

  function syncOrientation() {
    tablist.setAttribute(
      'aria-orientation',
      mobile.matches ? 'horizontal' : 'vertical'
    );
  }

  function selectTab(active, focus = false) {
    tabs.forEach((tab) => {
      const selected = tab === active;

      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;

      const panel = document.getElementById(
        tab.getAttribute('aria-controls')
      );

      if (panel) {
        panel.hidden = !selected;
      }
    });

    if (focus) active.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));

    tab.addEventListener('keydown', (event) => {
      let next;
      const increment = mobile.matches ? 2 : 1;

      switch (event.key) {
        case 'ArrowRight':
          next = (index + 1) % tabs.length;
          break;
        case 'ArrowLeft':
          next = (index - 1 + tabs.length) % tabs.length;
          break;
        case 'ArrowDown':
          next = (index + increment) % tabs.length;
          break;
        case 'ArrowUp':
          next = (index - increment + tabs.length) % tabs.length;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      selectTab(tabs[next], true);
    });
  });

  syncOrientation();
  mobile.addEventListener('change', syncOrientation);

  selectTab(
    tabs.find(tab => tab.getAttribute('aria-selected') === 'true')
      || tabs[0]
  );
})();