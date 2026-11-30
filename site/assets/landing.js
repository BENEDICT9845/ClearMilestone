(() => {
  'use strict';

  const demo = document.getElementById('system-demo');
  const motionButton = document.getElementById('motion-control');
  const stepButtons = [...document.querySelectorAll('[data-story-step]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const story = [
    { caption: 'Start with the contract.', title: 'Protocol pending', icon: '!', status: 'Pending evidence', detail: 'One milestone. Every dependency.' },
    { caption: 'Connect the workflows and their owners.', title: 'Protocol pending', icon: '!', status: 'Pending evidence', detail: 'Work continues in the existing tools.' },
    { caption: 'See the missing proof and the value at stake.', title: 'Signature missing', icon: '!', status: 'Evidence missing', detail: 'Acceptance record needs a signature.' },
    { caption: 'Evidence arrives. Billing readiness updates.', title: 'Protocol signed', icon: '✓', status: 'Ready to bill', detail: 'Source evidence received and reviewed.' },
  ];
  let step = 0;
  let paused = reducedMotion.matches;
  let visible = true;
  let timer;

  function renderStep(index) {
    step = index;
    const current = story[step];
    demo.dataset.step = String(step);
    document.getElementById('story-count').textContent = `0${step + 1} / 04`;
    document.getElementById('story-caption').textContent = current.caption;
    document.getElementById('acceptance-title').textContent = current.title;
    document.getElementById('acceptance-icon').textContent = current.icon;
    document.getElementById('acceptance-icon').setAttribute('aria-label', step === 3 ? 'Complete' : 'Pending');
    document.getElementById('milestone-status').textContent = current.status;
    document.getElementById('milestone-detail').textContent = current.detail;
    stepButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === step)));
  }

  function syncPlayback() {
    window.clearInterval(timer);
    const stopped = paused || document.hidden || !visible;
    demo.classList.toggle('is-paused', stopped);
    motionButton.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    motionButton.setAttribute('aria-pressed', String(paused));
    if (!stopped) timer = window.setInterval(() => renderStep((step + 1) % story.length), 4300);
  }

  motionButton.addEventListener('click', () => {
    paused = !paused;
    syncPlayback();
  });
  stepButtons.forEach(button => button.addEventListener('click', () => {
    paused = true;
    renderStep(Number(button.dataset.storyStep));
    syncPlayback();
  }));
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', event => {
    paused = event.matches;
    syncPlayback();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 }).observe(demo);
  }
  renderStep(0);
  syncPlayback();

  const roles = {
    finance: {
      breadcrumb: 'Finance / Milestone overview', eyebrow: 'YOUR MONTH AT A GLANCE', title: 'From milestones to billing.',
      metrics: [['Milestones this month', '€920,000'], ['Ready to bill', '€640,000'], ['Evidence pending', '€280,000']],
      columns: ['Project / milestone', 'This month', 'Readiness'], progress: 69.565,
      caption: 'Fictional November milestones and billing readiness',
      rows: [
        ['Assembly line A', 'M3 · Factory acceptance', '€370,000', 'Ready', 'ready'],
        ['Service contract B', 'M2 · Delivery accepted', '€270,000', 'Ready', 'ready'],
        ['Equipment project C', 'M4 · Site acceptance', '€280,000', 'Pending', 'pending'],
      ],
      insight: '€280,000 is waiting on customer acceptance evidence. The responsible owner and source record stay connected.',
    },
    project: {
      breadcrumb: 'Project lead / Delivery dependencies', eyebrow: 'ASSEMBLY LINE A · M4', title: 'Find the next dependency.',
      metrics: [['Connected workflows', '3'], ['Complete', '2 of 3'], ['Milestone value', '€370,000']],
      columns: ['Workflow / evidence', 'Owner', 'Status'], progress: 66.667,
      caption: 'Fictional project dependencies, responsible owners and evidence status',
      rows: [
        ['Engineering', 'Factory test report', 'M. Keller', 'Complete', 'ready'],
        ['Delivery', 'Installation record', 'L. Weber', 'Complete', 'ready'],
        ['Customer acceptance', 'Signed acceptance protocol', 'A. Schmidt', 'Pending', 'pending'],
      ],
      insight: 'A. Schmidt owns the missing acceptance record. Follow it back to the source and forward to the milestone it blocks.',
    },
    management: {
      breadcrumb: 'Management / Portfolio visibility', eyebrow: 'DELIVERY AND REVENUE TOGETHER', title: 'See the value behind the work.',
      metrics: [['Active contract value', '€2.4M'], ['Ready this month', '€640,000'], ['At risk this month', '€280,000']],
      columns: ['Project / dependency', 'Milestone value', 'Outlook'], progress: 69.565,
      caption: 'Fictional portfolio milestones, financial values and delivery outlook',
      rows: [
        ['Assembly line A', 'Factory acceptance complete', '€370,000', 'On track', 'ready'],
        ['Service contract B', 'Delivery accepted', '€270,000', 'On track', 'ready'],
        ['Equipment project C', 'Customer acceptance pending', '€280,000', 'At risk', 'risk'],
      ],
      insight: 'The November view connects €920,000 in milestones to delivery evidence. Payment timing also depends on invoicing and customer terms.',
    },
  };
  const roleButtons = [...document.querySelectorAll('[data-role]')];
  const rolePanel = document.getElementById('role-panel');

  function selectRole(button, focus = false) {
    const role = roles[button.dataset.role];
    roleButtons.forEach(tab => {
      tab.setAttribute('aria-selected', String(tab === button));
      tab.tabIndex = tab === button ? 0 : -1;
    });
    if (focus) button.focus();
    rolePanel.setAttribute('aria-labelledby', button.id);
    document.getElementById('panel-breadcrumb').textContent = role.breadcrumb;
    document.getElementById('panel-eyebrow').textContent = role.eyebrow;
    document.getElementById('panel-title').textContent = role.title;
    ['one', 'two', 'three'].forEach((number, index) => {
      document.getElementById(`metric-${number}-label`).textContent = role.metrics[index][0];
      document.getElementById(`metric-${number}-value`).textContent = role.metrics[index][1];
      document.getElementById(`column-${number}`).textContent = role.columns[index];
    });
    document.getElementById('readiness-bar-fill').style.width = `${role.progress}%`;
    document.getElementById('panel-table-caption').textContent = role.caption;
    document.getElementById('panel-insight').textContent = role.insight;
    const rows = role.rows.map(([title, detail, value, status, state]) => {
      const row = document.createElement('tr');
      const first = document.createElement('td');
      const name = document.createElement('strong');
      const description = document.createElement('span');
      name.textContent = title;
      description.textContent = detail;
      first.append(name, description);
      const amount = document.createElement('td');
      amount.textContent = value;
      const readiness = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `table-status ${state}`;
      badge.textContent = status;
      readiness.append(badge);
      row.append(first, amount, readiness);
      return row;
    });
    document.getElementById('role-rows').replaceChildren(...rows);
    rolePanel.classList.remove('is-changing');
    requestAnimationFrame(() => rolePanel.classList.add('is-changing'));
  }

  roleButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectRole(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % roleButtons.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + roleButtons.length - 1) % roleButtons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = roleButtons.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        selectRole(roleButtons[next], true);
      }
    });
  });

  const isLocal = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
  if (isLocal) {
    document.getElementById('local-form-note').hidden = false;
    document.querySelector('form[name="design-partner"]').addEventListener('submit', event => {
      event.preventDefault();
      document.getElementById('form-status').textContent = 'Preview only: no enquiry was sent. The published site submits this form to Netlify.';
    });
  }
})();
