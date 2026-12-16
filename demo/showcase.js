// Complete components built with the mixins. The page shows this exact code.
module.exports = [
  {
    id: 'hero-and-navigation',
    title: 'Hero with navigation',
    note: 'A frosted bar over a vivid gradient, with a heading that scales with the window.',
    scss: `.welcome {
  @include vivid-gradient(#3b1d8f, #b81d55, 120deg);
  padding: 1rem 1rem fluid(48px, 112px);
  border-radius: 12px;
  color: #fff;
}

.welcome-nav {
  @include glass(#fff, 0.16);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.25rem;
  border-radius: 10px;
  font-weight: 700;
}

.welcome-menu {
  @include tap-target;
  @include focus-ring(#fff);
  width: 24px;
  height: 16px;
  border: solid #fff;
  border-width: 3px 0;
  background: none;
  cursor: pointer;
}

.welcome-menu-label {
  @include visually-hidden;
}

.welcome-text {
  @include wrapper(34rem);
  @include stack;
  margin-top: fluid(40px, 88px);
  text-align: center;
}

.welcome-title {
  @include fluid-type(32px, 64px);
  line-height: 1.05;
  font-weight: 800;
  letter-spacing: -0.02em;
}`,
    html: `<div class="welcome">
  <div class="welcome-nav">
    <span>Northwind</span>
    <button type="button" class="welcome-menu"><span class="welcome-menu-label">Open menu</span></button>
  </div>
  <div class="welcome-text">
    <p class="welcome-title">Plan the trip, skip the spreadsheet</p>
    <p>One shared page for flights, beds and who owes whom.</p>
  </div>
</div>`,
  },
  {
    id: 'pricing-cards',
    title: 'Pricing cards',
    note: 'Columns appear when there is room. The colors follow light and dark mode.',
    scss: `.plans {
  @include auto-grid(13rem, 1.25rem);
}

.plan {
  @include light-dark(--plan-surface, #fff, #1f2b49);
  @include light-dark(color, #16213a, #e8ecf6);
  @include stack(0.75rem);
  @include smooth-shadow(24px, 0.18);
  padding: fluid(20px, 32px);
  border: 3px solid transparent;
  border-radius: 16px;
  background: var(--plan-surface);
}

.plan-featured {
  @include gradient-border($width: 3px, $radius: 16px, $background: var(--plan-surface));
}

.plan-name {
  font-weight: 700;
}

.plan-price {
  @include fluid-type(32px, 44px);
  line-height: 1.1;
  font-weight: 800;
}

.plan-button {
  @include focus-ring(#4361ee);
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: #b81d55;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  @include motion-safe {
    transition: background-color 0.2s;
  }

  &:hover {
    background: #8f1441;
  }
}`,
    html: `<div class="plans">
  <div class="plan">
    <p class="plan-name">Solo</p>
    <p class="plan-price">Free</p>
    <p>One trip at a time.</p>
    <button type="button" class="plan-button">Choose Solo</button>
  </div>
  <div class="plan plan-featured">
    <p class="plan-name">Group</p>
    <p class="plan-price">$6</p>
    <p>Unlimited trips, up to ten people.</p>
    <button type="button" class="plan-button">Choose Group</button>
  </div>
  <div class="plan">
    <p class="plan-name">Club</p>
    <p class="plan-price">$18</p>
    <p>Shared budgets for bigger crowds.</p>
    <button type="button" class="plan-button">Choose Club</button>
  </div>
</div>`,
  },
  {
    id: 'dialog',
    title: 'Dialog',
    note: 'Opens and closes with a small movement, and no JavaScript.',
    scss: `.invite-open,
.invite-close {
  @include focus-ring(#4361ee);
  min-height: 44px;
  padding: 0 1.25rem;
  border: 0;
  border-radius: 8px;
  background: #b81d55;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.invite {
  @include light-dark(background-color, #fff, #1f2b49);
  @include light-dark(color, #16213a, #e8ecf6);
  @include popover-transition(0.25s, translateY(16px) scale(0.97));
  @include smooth-shadow(48px, 0.4);
  @include stack;
  width: min(26rem, 100% - 2rem);
  padding: 2rem;
  border: 0;
  border-radius: 16px;

  &::backdrop {
    background: rgb(22 33 58 / 45%);
  }
}

.invite-title {
  @include fluid-type(20px, 26px);
  font-weight: 800;
}`,
    html: `<button type="button" class="invite-open" popovertarget="invite">Invite someone</button>
<div popover id="invite" class="invite" role="dialog" aria-labelledby="invite-title">
  <p id="invite-title" class="invite-title">Invite someone</p>
  <p>They can see the whole plan and add their own bookings.</p>
  <button type="button" class="invite-close" popovertarget="invite" popovertargetaction="hide">Got it</button>
</div>`,
  },
];
