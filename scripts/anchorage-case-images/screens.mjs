// The screens in the Shared Policies case, redrawn with placeholder data.
// Names come from Anchorage's public help docs, not from real clients.

const svg = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const help = svg(17, '<circle cx="12" cy="12" r="10"/><path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.4-2.8 4"/><path d="M12 17.2v.1"/>');
const down = svg(15, '<path d="M12 4v16M6 14l6 6 6-6"/>');
const chevron = svg(20, '<path d="m9 5 7 7-7 7"/>');
const caret = svg(18, '<path d="m5 9 7 7 7-7"/>');
const safe = (size) => svg(size, '<rect x="3" y="3" width="18" height="15" rx="2.5"/><circle cx="10" cy="10.5" r="2.8"/><path d="M17 8v5M7 21h2M15 21h2"/>');
const arrow = svg(28, '<path d="M3 12h17M14 6l6 6-6 6"/>');
const asset = {
  diamond: svg(14, '<path fill="currentColor" d="m12 3 8 9-8 9-8-9z"/>'),
  ring: svg(14, '<circle cx="12" cy="12" r="8" stroke-width="4"/>'),
  hex: svg(14, '<path stroke-width="4" d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/>'),
  tri: svg(14, '<path fill="currentColor" d="m12 4 9 16H3z"/>'),
};

const pill = (text) => `<span class="pill">${text}</span>`;
const badge = (text) => `<span class="badge">${text}</span>`;
const avatars = (names) => names.map((n) => `<span class="avatar">${n}</span>`).join('');
const rule = (operation, quorum, end = '', cls = '') =>
  `<div class="rule ${cls}">For ${pill(operation)} then quorum is ${pill(quorum)}${end && `<span class="end">${end}</span>`}</div>`;
const ordered = `<div class="label">${down} Ordered by priority and operation ${help}</div>`;
const remaining = `<div class="label" style="margin-top:12px">All remaining operations ${help}</div>`;

const vault = (name, assets) => `<div class="vault"><div>${name}</div><div class="assets">${assets.map((a) => asset[a]).join('')}</div></div>`;
const VAULTS = [
  ['Vault 1', ['ring', 'diamond', 'hex', 'tri']],
  ['Vault 2', ['diamond', 'hex']],
  ['Vault 3', ['tri', 'ring', 'diamond']],
  ['Vault 4', ['ring', 'diamond']],
  ['Vault 5', ['diamond', 'tri', 'hex']],
];

const policyCard = (name, rules, users, vaults, cls = '') => `
  <div class="card row ${cls}" style="gap:14px;background:var(--row)">
    ${safe(24)}
    <div><div>${name}</div><div class="muted" style="font-size:12px">${rules} rules · ${users} users · Assigned to ${vaults === 1 ? '1 vault' : `${vaults} vaults`}</div></div>
  </div>`;

const phoneRow = (name, count, sub) => `
  <div class="card row" style="justify-content:space-between"><div><div class="row" style="gap:8px"><b>${name}</b>${badge(count)}</div><div class="sub" style="margin-top:4px">${sub}</div></div>${chevron}</div>`;

const hero = (cls) => `
<section class="shot hero ${cls}">
  <div class="web">
    <div class="web-bar"><span class="muted">Policies</span><span class="muted">/</span>Treasury policy</div>
    <div class="web-body">
      <div class="h">Treasury policy</div><div class="muted" style="font-size:12px">Governs vault operations</div>
      <div class="tabs"><span class="on">Rules ${badge(3)}</span><span class="muted">Users ${badge(5)}</span><span class="muted">Assigned vaults ${badge(4)}</span></div>
      <div class="stack" style="gap:10px">${ordered}${rule('Withdrawal', '2 of 3 approvers')}${rule('Staking', '1 of 2 approvers')}${remaining}${rule('Any vault operation', '2 of 5 approvers')}</div>
    </div>
  </div>
  <div class="phone">
    <div class="phone-title" style="padding-top:26px">Vault policy</div>
    <div class="phone-body stack" style="gap:16px">
      <div><div>Treasury policy</div><div class="sub">Governs vault operations.</div></div>
      ${phoneRow('Users', 5, 'Manage who can initiate, approve, or view operations')}
      ${phoneRow('Rules', 3, 'Manage rules for operation approvals')}
      ${phoneRow('Assigned vaults', 4, 'Manage which vaults this policy governs')}
    </div>
  </div>
</section>`;

const person = ({ initials, name, email, role, roleSub, group, policies }) => `
  <div class="phone">
    <div class="phone-title">${name}</div>
    <div class="phone-body" style="font-weight:400">
      <div style="display:grid;justify-items:center;padding:16px 0 26px">
        <div style="width:84px;height:84px;border-radius:50%;background:#fff;color:#0a0f1f;display:grid;place-items:center;font-size:26px">${initials}</div>
        <div style="font-size:24px;line-height:32px;margin-top:14px">${name}</div><div class="muted">${email}</div>
      </div>
      <div class="muted" style="font-size:12px;border-top:1px solid var(--line);padding:14px 0 12px">Role assignments</div>
      <div class="card"><b style="font-weight:400">${role}</b><div class="sub" style="margin-top:4px">${roleSub}</div></div>
      <div class="muted" style="font-size:12px;border-top:1px solid var(--line);margin-top:22px;padding:14px 0 12px">${group}</div>
      <div class="stack">${policies.map(([p, permission]) => `<div class="card row" style="justify-content:space-between"><div><b style="font-weight:400">${p}</b><div style="margin-top:8px">${badge(permission)}</div></div>${caret}</div>`).join('')}</div>
    </div>
  </div>`;

const part = (name, colour, body) => `<div><div class="part-name" style="color:${colour}">${name}</div><div class="part" style="border-color:${colour}">${body}</div></div>`;

const treasuryVault = ([name, assets], people, rules) => `<div>${vault(name, assets)}<div class="card row" style="gap:5px;margin-top:6px;padding:10px 12px">${avatars(people)}<span style="margin-left:auto">${badge(rules)}</span></div></div>`;
const TEAM = ['DR', 'EJ', 'FO', 'JP', 'MJ'];

export const screens = {
  hero: hero(''),
  'hero-wide': hero('wide'),

  drift: `<section class="shot"><div class="vaults5">${VAULTS.map(([n, a], i) => `
    <div class="${i === 3 ? 'drift' : ''}">${vault(n, a)}<div class="state" style="margin-top:12px">${i === 3 ? '2 of 4' : '3 of 5'} approvers${i === 3 ? '<br>Drifted' : ''}</div></div>`).join('')}</div></section>`,

  'rule-to-policy': `<section class="shot">
    <div class="cap muted">Before</div>
    <div class="card outline" style="max-width:400px;background:var(--row)"><div style="font-size:16px">Withdrawal <s class="muted">policy</s> <span class="blue">rule</span></div><div class="muted" style="font-size:13px;margin-top:2px">Vault 3 · 2 of 3 approvers to complete quorum</div></div>
    <svg width="24" height="40" viewBox="0 0 24 40" style="margin:6px 0 6px 40px" fill="none" stroke="#5580f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v34M5 29l7 7 7-7"/></svg>
    <div class="cap blue">Now</div>
    <div class="outline" style="border-radius:12px;padding:22px">
      <div class="h">Treasury policy</div><div class="muted" style="font-size:13px">Governs vault operations</div>
      <div class="cap muted" style="margin-top:22px">Rules</div>
      <div class="stack" style="gap:8px">${rule('Withdrawal', '2 of 3 approvers', '<span class="blue">Was a policy</span>', 'outline')}${rule('Staking', '1 of 2 approvers')}</div>
      <div class="cap muted" style="margin-top:22px">Users and their permissions</div>
      <div class="row" style="gap:12px;flex-wrap:wrap"><div class="card row" style="gap:6px;padding:10px 14px">${avatars(TEAM.slice(0, 3))}<span style="margin-left:6px">Initiate and approve</span></div><div class="card row" style="gap:6px;padding:10px 14px">${avatars(TEAM.slice(3))}<span style="margin-left:6px">Initiate only</span></div></div>
      <div class="cap muted" style="margin-top:22px">Assigned to</div>
      <div class="cols" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${VAULTS.slice(0, 3).map((v) => vault(...v)).join('')}</div>
    </div></section>`,

  'one-policy-many-vaults': `<section class="shot">
    <div class="only-d">
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:18px">${policyCard('Treasury policy', 3, 5, 2, 'outline')}${policyCard('Sensitive policy', 4, 3, 1)}</div>
      <svg class="wires" width="864" height="84" viewBox="0 0 864 84"><g stroke="#5580f6"><path d="M285 0C285 50 138 34 138 84M285 0C285 50 432 34 432 84"/></g><path stroke="#fff" d="M726 0V84"/></svg>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">${treasuryVault(VAULTS[0], TEAM, '3 rules')}${treasuryVault(VAULTS[1], TEAM, '3 rules')}${treasuryVault(VAULTS[2], ['JB', 'SJ', 'SL'], '4 rules')}</div>
    </div>
    <div class="only-m">
      ${policyCard('Treasury policy', 3, 5, 2, 'outline')}
      <div class="stack" style="border-left:2px solid var(--blue);margin:0 0 28px 24px;padding:16px 0 0 18px">${treasuryVault(VAULTS[0], TEAM, '3 rules')}${treasuryVault(VAULTS[1], TEAM, '3 rules')}</div>
      ${policyCard('Sensitive policy', 4, 3, 1)}
      <div style="border-left:2px solid #fff;margin-left:24px;padding:16px 0 0 18px">${treasuryVault(VAULTS[2], ['JB', 'SJ', 'SL'], '4 rules')}</div>
    </div></section>`,

  roles: `<section class="shot"><div class="phones row" style="gap:36px;justify-content:center;align-items:stretch">
    ${person({ initials: 'JP', name: 'John P', email: 'john.p@example.com', role: 'Administrator', roleSub: 'Administrative role', group: 'Administrator policies', policies: [['Admin policy', 'Initiate and approve']] })}
    ${person({ initials: 'EJ', name: 'Emma J', email: 'emma.j@example.com', role: 'Operator', roleSub: 'Access set by vault policies', group: 'Vault policies', policies: [['Treasury policy', 'Initiate and approve'], ['Trading policy', 'Initiate only']] })}
  </div></section>`,

  'rule-anatomy': `<section class="shot"><div class="anatomy">
    ${part('Operation', '#fff', `For ${pill('Withdrawal')}`)}
    ${part('Condition', 'var(--purple)', `${pill('destination')}${pill('is')}${pill('any trusted address')}`)}
    ${part('Outcome', 'var(--blue)', `then quorum is ${pill('2 of 3 approvers')}`)}
  </div></section>`,

  'first-match': `<section class="shot"><div class="cols" style="display:grid;grid-template-columns:220px 1fr;gap:28px;align-items:center">
    <div class="card" style="padding:20px;background:var(--badge)"><div class="cap muted">New operation</div><div class="h">Withdrawal</div><div class="blue">Needs 2 of 3 approvers</div></div>
    <div class="stack" style="gap:10px">${ordered}
      ${rule('Staking', '2 of 4 approvers', '<span class="muted">No match</span>')}
      ${rule('Withdrawal', '2 of 3 approvers', '<span class="pill" style="background:var(--blue)">First match · applies</span>', 'outline')}
      ${remaining}
      ${rule('Any vault operation', '3 of 5 approvers', '<span class="muted">Not checked</span>')}
    </div></div></section>`,

  'long-list': `<section class="shot"><div style="max-width:620px;margin:0 auto">
    <div class="rule">For ${pill('Withdrawal')}${pill('destination')}${pill('is')}<span class="pill" style="outline:2px solid var(--blue);gap:6px;padding-right:10px">1 of 12 trusted addresses ${caret}</span></div>
    <div class="menu" style="margin-top:10px">${['Cold storage', 'Hot wallet', 'Exchange settlement', 'Payroll wallet', 'Market maker'].map((t) => `<div>${t}</div>`).join('')}<div class="muted">and 7 more</div></div>
  </div></section>`,

  migration: `<section class="shot"><div class="cols" style="display:grid;grid-template-columns:1fr 60px 1fr;gap:20px;align-items:center">
    <div><div class="cap muted">Before</div><div class="stack" style="gap:8px">${[1, 2, 3, 4].map((n) => policyCard(`Vault ${n} policy`, 3, 5, 1)).join('')}${policyCard('Vault 5 policy', 4, 3, 1, 'own')}</div></div>
    <div class="blue only-d" style="justify-self:center">${arrow}</div>
    <div class="blue only-m" style="justify-self:center;transform:rotate(90deg)">${arrow}</div>
    <div><div class="cap blue">After</div><div class="stack" style="gap:8px">${policyCard('Treasury policy', 3, 5, 4, 'outline')}${policyCard('Vault 5 policy', 4, 3, 1, 'own')}</div></div>
  </div></section>`,

  'one-change': `<section class="shot"><div class="cols" style="display:grid;grid-template-columns:420px 1fr;gap:44px;align-items:center">
    <div class="card" style="padding:24px;border:1px solid #38383a">
      <div style="font-size:18px;font-weight:400">Add user</div><div class="muted">Add Ken A to Treasury policy</div>
      <div class="row" style="gap:8px;margin:8px 0 18px"><span style="width:6px;height:6px;border-radius:50%;background:#f2b84b"></span>Needs approval</div>
      <div class="op"><hr><span class="muted">User</span><span>Ken A</span><span class="muted">Email</span><span>ken.a@example.com</span><hr>
        <span class="muted">Vault policy</span><span>Treasury policy</span>
        <span class="muted">Rule changes</span><span class="stack" style="gap:6px;justify-items:start">${pill('Any vault operation')}<span class="pill" style="gap:8px">2 of 6 approvers <s class="muted">2 of 5</s></span></span><hr>
        <span class="muted">Permission</span><span>Initiate and approve</span></div>
    </div>
    <div><div class="cap blue">Every vault on the policy</div><div class="grid">${`<div class="tile">${safe(20)}</div>`.repeat(48)}</div></div>
  </div></section>`,
};
