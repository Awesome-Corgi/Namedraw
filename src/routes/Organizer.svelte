<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import CopyButton from '../components/CopyButton.svelte';
  import { api, ApiError } from '../lib/api';
  import { forgetOrganizerKey, readOrganizerKey, saveOrganizerKey } from '../lib/storage';
  import type { OrganizerView } from '../../shared/types';

  let { slug }: { slug: string } = $props();

  let token = $state('');
  let view = $state<OrganizerView | null>(null);
  let loading = $state(true);
  let error = $state('');
  let notice = $state('');
  let busy = $state('');
  let keyInput = $state('');
  let keyError = $state('');

  let newName = $state('');
  let bulkOpen = $state(false);
  let bulkText = $state('');
  let editingId = $state<string | null>(null);
  let editName = $state('');
  let removingId = $state<string | null>(null);
  let releasingId = $state<string | null>(null);

  let giverId = $state('');
  let receiverId = $state('');
  let mutual = $state(true);

  let confirmReset = $state(false);
  let rulesOpen = $state(false);
  let refreshing = $state(false);
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  const shareLink = $derived(`${location.origin}/e/${slug}`);
  const organizerLink = $derived(`${location.origin}/o/${slug}`);
  const statusText = $derived(
    view ? ({ open: 'Open', drawn: 'Names drawn', closed: 'Closed' } as const)[view.status] : ''
  );
  const claimedCount = $derived(view?.participants.filter((person) => person.claimed).length ?? 0);
  const nameById = $derived(new Map((view?.participants ?? []).map((person) => [person.id, person.name])));
  const canRule = $derived(Boolean(giverId && receiverId && giverId !== receiverId));

  type RuleRow = { key: string; giverId: string; receiverId: string; mutual: boolean };

  const rules = $derived.by((): RuleRow[] => {
    if (!view) return [];
    const present = new Set(view.exclusions.map((rule) => `${rule.giverId}|${rule.receiverId}`));
    const seen = new Set<string>();
    const rows: RuleRow[] = [];
    for (const rule of view.exclusions) {
      const forward = `${rule.giverId}|${rule.receiverId}`;
      if (seen.has(forward)) continue;
      const backward = `${rule.receiverId}|${rule.giverId}`;
      const isMutual = present.has(backward);
      seen.add(forward);
      if (isMutual) seen.add(backward);
      rows.push({ key: forward, giverId: rule.giverId, receiverId: rule.receiverId, mutual: isMutual });
    }
    return rows;
  });

  function toast(message: string) {
    notice = message;
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => (notice = ''), 5000);
  }

  onDestroy(() => {
    if (noticeTimer) clearTimeout(noticeTimer);
  });

  async function load() {
    token = readOrganizerKey(slug);
    if (!token) {
      loading = false;
      return;
    }
    loading = true;
    try {
      view = await api.getOrganizer(slug, token);
      rulesOpen = view.exclusions.length > 0;
      error = '';
    } catch (caught) {
      if (caught instanceof ApiError && (caught.status === 401 || caught.status === 403)) {
        forgetOrganizerKey(slug);
        token = '';
        keyError = caught.message;
      } else {
        error = caught instanceof ApiError ? caught.message : 'The dashboard could not be loaded.';
      }
    } finally {
      loading = false;
    }
  }

  /** Quietly re-reads joins and status without disturbing the page. */
  async function refresh() {
    if (!token || !view || busy || refreshing) return;
    refreshing = true;
    try {
      view = await api.getOrganizer(slug, token);
      error = '';
    } catch {
      // Keep the last good view; a background refresh must never blank the page.
    } finally {
      refreshing = false;
    }
  }

  onMount(() => {
    void load();
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 15000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });

  async function act(label: string, run: () => Promise<OrganizerView>, done = ''): Promise<boolean> {
    busy = label;
    error = '';
    try {
      view = await run();
      if (done) toast(done);
      return true;
    } catch (caught) {
      error = caught instanceof ApiError ? caught.message : 'That change could not be saved.';
      return false;
    } finally {
      busy = '';
    }
  }

  async function addOne(event?: SubmitEvent) {
    event?.preventDefault();
    const name = newName.trim();
    if (!name || busy) return;
    busy = 'add';
    error = '';
    try {
      view = await api.addParticipant(slug, token, name);
      newName = '';
      toast(`${name} is on the list.`);
    } catch (caught) {
      error = caught instanceof ApiError ? caught.message : 'That name could not be added.';
    } finally {
      busy = '';
    }
  }

  async function addBulk() {
    if (!bulkText.trim() || busy) return;
    busy = 'bulk';
    error = '';
    try {
      const response = await api.addParticipants(slug, token, bulkText);
      view = response;
      bulkText = '';
      const skipped = response.skipped?.length ?? 0;
      toast(
        skipped > 0
          ? `Names added. ${skipped} duplicate${skipped === 1 ? ' was' : 's were'} skipped.`
          : 'Names added.'
      );
    } catch (caught) {
      error = caught instanceof ApiError ? caught.message : 'Those names could not be added.';
    } finally {
      busy = '';
    }
  }

  function startEdit(participant: { id: string; name: string }) {
    editingId = participant.id;
    editName = participant.name;
    removingId = null;
  }

  async function saveEdit(event?: SubmitEvent) {
    event?.preventDefault();
    if (!editingId) return;
    const name = editName.trim();
    if (!name) return;
    const ok = await act('rename', () => api.renameParticipant(slug, token, editingId!, name), 'Name updated.');
    if (ok) {
      editingId = null;
      editName = '';
    }
  }

  async function release(participantId: string) {
    const ok = await act(
      'release',
      () => api.releaseClaim(slug, token, participantId),
      'Claim released — that name can be claimed again.'
    );
    if (ok) releasingId = null;
  }

  async function remove(participantId: string) {
    const ok = await act('remove', () => api.removeParticipant(slug, token, participantId), 'Participant removed.');
    if (ok) removingId = null;
  }

  async function addRule() {
    if (!canRule) return;
    const ok = await act('rule', () => api.addRule(slug, token, giverId, receiverId, mutual), 'Restriction added.');
    if (ok) {
      receiverId = '';
      rulesOpen = true;
    }
  }

  async function removeRule(rule: RuleRow) {
    await act(
      'rule',
      () => api.removeRule(slug, token, rule.giverId, rule.receiverId, rule.mutual),
      'Restriction removed.'
    );
  }

  async function draw() {
    await act('draw', () => api.draw(slug, token), 'Names drawn — everyone can open their result now.');
  }

  async function reset() {
    const ok = await act('reset', () => api.reset(slug, token), 'Drawing reset. You can adjust and draw again.');
    if (ok) confirmReset = false;
  }

  async function toggleClosed() {
    if (!view) return;
    const closing = view.status !== 'closed';
    await act('status', () => api.setClosed(slug, token, closing), closing ? 'Drawing closed.' : 'Drawing reopened.');
  }

  function useKey(event: SubmitEvent) {
    event.preventDefault();
    const candidate = keyInput.trim();
    if (!candidate) return;
    saveOrganizerKey(slug, candidate);
    token = candidate;
    keyInput = '';
    keyError = '';
    void load();
  }

  function forgetKey() {
    forgetOrganizerKey(slug);
    token = '';
    view = null;
    keyError = 'The organizer key was removed from this browser.';
  }

  function selectAll(event: FocusEvent) {
    const target = event.currentTarget as HTMLInputElement | null;
    target?.select();
  }
</script>

<div class="shell organizer">
  {#if loading && !view}
    <div class="panel loading-panel">
      <span class="spinner"></span>
      <p>Unwrapping your organizer page…</p>
    </div>
  {:else if !token}
    <div class="panel panel-stitch key-panel">
      <p class="section-label">Organizer access</p>
      <h1 class="panel-title">Your organizer key</h1>
      <p class="panel-intro">
        This browser does not hold the key for this drawing. Paste the key that was shown when you
        created it — it is the only way to manage the draw.
      </p>
      {#if keyError}
        <p class="alert key-alert" role="alert">{keyError}</p>
      {/if}
      <form class="field-row key-form" onsubmit={useKey}>
        <div class="field">
          <label class="label" for="organizer-key">Organizer key</label>
          <input
            id="organizer-key"
            class="input"
            type="text"
            bind:value={keyInput}
            autocomplete="off"
            spellcheck="false"
            placeholder="Paste your key"
          />
        </div>
        <button class="btn btn-primary" type="submit" disabled={!keyInput.trim()}>Open dashboard</button>
      </form>
      <p class="hint key-hint">
        Lost the key? A new drawing takes about a minute — the names can be pasted in again.
      </p>
    </div>
  {:else if !view}
    <div class="panel">
      <p class="section-label">Something went wrong</p>
      <h1 class="panel-title">This dashboard could not be opened</h1>
      <p class="panel-intro">{error || 'Please refresh the page and try again.'}</p>
      <div class="btn-row key-actions">
        <button class="btn btn-primary" type="button" onclick={load}>Try again</button>
        <button class="btn btn-quiet" type="button" onclick={forgetKey}>Use a different key</button>
      </div>
    </div>
  {:else}
    <div class="dash-head">
      <p class="eyebrow">Organizer</p>
      <h1 class="dash-title">{view.title}</h1>
      {#if view.details}
        <p class="dash-details">{view.details}</p>
      {/if}
      <div class="dash-meta">
        <span class="status status--{view.status}">{statusText}</span>
        <span class="tag tag--on-dark">{claimedCount} of {view.participants.length} joined</span>
      </div>
    </div>

    {#if notice}
      <p class="alert notice" role="status">{notice}</p>
    {/if}
    {#if error}
      <p class="alert notice notice--error" role="alert">{error}</p>
    {/if}

    <div class="panel panel-stitch">
      <p class="section-label">Everyone joins here</p>
      <h2 class="panel-title">Send them this link</h2>
      <p class="panel-intro">
        One link for the whole group. Each person picks their own name, and only their own browser
        can open the gift that is theirs.
      </p>

      <div class="link-field">
        <span class="label">Receiving link — send this to everyone</span>
        <div class="share-row">
          <input
            class="input share-input"
            type="text"
            readonly
            value={shareLink}
            onfocus={selectAll}
            aria-label="Receiving link"
          />
          <CopyButton value={shareLink} label="Copy link" />
        </div>
      </div>

      <div class="link-field">
        <span class="label">Organizer link — keep this one</span>
        <div class="share-row">
          <input
            class="input share-input"
            type="text"
            readonly
            value={organizerLink}
            onfocus={selectAll}
            aria-label="Organizer link"
          />
          <CopyButton value={organizerLink} label="Copy link" />
        </div>
        <p class="hint link-hint">
          Keep this one. It opens this page in your browser, which remembers your organizer key.
        </p>
      </div>

      <hr class="divider" />

      <div class="spread mini-head">
        <div>
          <h3 class="sub-title">Participants</h3>
          <p class="hint">{view.participants.length} added · {claimedCount} joined</p>
        </div>
        {#if view.status !== 'open'}
          <span class="tag tag--wine">Locked after the draw</span>
        {/if}
      </div>

      {#if view.status === 'open'}
        <form class="field-row add-row" onsubmit={addOne}>
          <div class="field">
            <label class="label" for="new-name">Add someone</label>
            <input
              id="new-name"
              class="input"
              type="text"
              bind:value={newName}
              maxlength="40"
              placeholder="e.g. Aunt Margot"
              autocomplete="off"
            />
          </div>
          <button class="btn btn-primary btn-sm" type="submit" disabled={!newName.trim() || busy === 'add'}>
            Add
          </button>
          <button
            class="btn btn-quiet btn-sm"
            type="button"
            onclick={() => (bulkOpen = !bulkOpen)}
            aria-expanded={bulkOpen}
          >
            {bulkOpen ? 'Hide list' : 'Paste a list'}
          </button>
        </form>

        {#if bulkOpen}
          <div class="bulk-box">
            <label class="label" for="bulk-names">Paste names</label>
            <textarea
              id="bulk-names"
              class="textarea"
              bind:value={bulkText}
              placeholder={'Mum\nDad\nAunt Margot\nUncle Ray'}
            ></textarea>
            <div class="btn-row bulk-actions">
              <button class="btn btn-primary btn-sm" type="button" onclick={addBulk} disabled={!bulkText.trim() || busy === 'bulk'}>
                Add names
              </button>
              <span class="hint">One per line or comma-separated. Duplicates are skipped.</span>
            </div>
          </div>
        {/if}
      {/if}

      {#if view.participants.length === 0}
        <p class="empty participant-empty">No one yet. Add the first name above.</p>
      {:else}
        <ul class="rows participant-rows">
          {#each view.participants as participant (participant.id)}
            <li class="row">
              {#if editingId === participant.id}
                <form class="row-edit" onsubmit={saveEdit}>
                  <input
                    class="input input-sm"
                    type="text"
                    bind:value={editName}
                    maxlength="40"
                    aria-label={`Rename ${participant.name}`}
                  />
                  <button class="btn btn-primary btn-sm" type="submit" disabled={!editName.trim()}>Save</button>
                  <button class="btn btn-quiet btn-sm" type="button" onclick={() => (editingId = null)}>
                    Cancel
                  </button>
                </form>
              {:else if removingId === participant.id}
                <div class="row-edit">
                  <span class="hint">Remove {participant.name} and their rules?</span>
                  <button class="btn btn-danger btn-sm" type="button" onclick={() => remove(participant.id)}>
                    Remove
                  </button>
                  <button class="btn btn-quiet btn-sm" type="button" onclick={() => (removingId = null)}>
                    Keep
                  </button>
                </div>
              {:else if releasingId === participant.id}
                <div class="row-edit">
                  <span class="hint">Release {participant.name}'s claim so they can claim again?</span>
                  <button class="btn btn-quiet btn-sm" type="button" onclick={() => release(participant.id)}>
                    Release
                  </button>
                  <button class="btn btn-quiet btn-sm" type="button" onclick={() => (releasingId = null)}>
                    Keep
                  </button>
                </div>
              {:else}
                <div class="row-main">
                  <span class="row-name">{participant.name}</span>
                  {#if participant.claimed}
                    <span class="tag tag--wine">Joined</span>
                  {:else}
                    <span class="tag tag--quiet">Invited</span>
                  {/if}
                </div>
                {#if view.status === 'open' || (participant.claimed && view.status !== 'closed')}
                  <div class="row-actions">
                    {#if participant.claimed}
                      <button
                        class="icon-btn"
                        type="button"
                        aria-label={`Release ${participant.name}'s claim`}
                        onclick={() => {
                          releasingId = participant.id;
                          removingId = null;
                          editingId = null;
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="M6.6 9V7.4A2.4 2.4 0 0 1 9 5h2.4a2.4 2.4 0 0 1 2.4 2.4V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                          <rect x="4.6" y="9" width="11" height="7.4" rx="1.8" stroke="currentColor" stroke-width="1.5" />
                        </svg>
                      </button>
                    {/if}
                    {#if view.status === 'open'}
                    <button
                      class="icon-btn"
                      type="button"
                      aria-label={`Rename ${participant.name}`}
                      onclick={() => startEdit(participant)}
                    >
                      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M13.6 3.7l2.7 2.7-8.4 8.4-3.8.9.9-3.8 8.6-8.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                      </svg>
                    </button>
                    <button
                      class="icon-btn danger"
                      type="button"
                      aria-label={`Remove ${participant.name}`}
                      onclick={() => {
                        removingId = participant.id;
                        editingId = null;
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                    {/if}
                  </div>
                {/if}
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="panel">
      <details class="rules-details" bind:open={rulesOpen}>
        <summary class="rules-summary">
          <span class="rules-summary-title">Who shouldn't draw whom?</span>
          <span class="tag tag--quiet">{rules.length === 0 ? 'None set' : `${rules.length} set`}</span>
          <span class="rules-chevron" aria-hidden="true"></span>
        </summary>
        <p class="hint rules-hint">
          Optional. Keep partners, siblings or the two who always swap apart. Nobody can ever draw
          themselves.
        </p>

      {#if view.status === 'open' && view.participants.length >= 2}
        <div class="rule-form">
          <div class="field">
            <label class="label" for="rule-giver">This person</label>
            <select id="rule-giver" class="select" bind:value={giverId}>
              <option value="">Choose…</option>
              {#each view.participants as person (person.id)}
                <option value={person.id}>{person.name}</option>
              {/each}
            </select>
          </div>
          <span class="rule-cannot">can't draw</span>
          <div class="field">
            <label class="label" for="rule-receiver">this person</label>
            <select id="rule-receiver" class="select" bind:value={receiverId}>
              <option value="">Choose…</option>
              {#each view.participants as person (person.id)}
                <option value={person.id} disabled={person.id === giverId}>{person.name}</option>
              {/each}
            </select>
          </div>
          <div class="rule-actions">
            <label class="checkbox">
              <input type="checkbox" bind:checked={mutual} />
              Mutual
            </label>
            <button
              class="btn btn-primary btn-sm"
              type="button"
              disabled={!canRule || busy === 'rule'}
              onclick={addRule}
            >
              Add rule
            </button>
          </div>
        </div>
      {:else if view.participants.length < 2}
        <p class="empty rules-empty">Add at least two people before setting rules.</p>
      {/if}

      {#if rules.length === 0}
        <p class="empty rules-empty">No restrictions yet — any name can go to anyone but themselves.</p>
      {:else}
        <ul class="rows rule-rows">
          {#each rules as rule (rule.key)}
            <li class="row">
              <div class="row-main">
                <span class="row-name">{nameById.get(rule.giverId) ?? 'Unknown'}</span>
                <span class="rule-arrow">{rule.mutual ? '↔' : '→'}</span>
                <span class="row-name">{nameById.get(rule.receiverId) ?? 'Unknown'}</span>
                {#if rule.mutual}
                  <span class="tag tag--quiet">mutual</span>
                {/if}
              </div>
              {#if view.status === 'open'}
                <div class="row-actions">
                  <button
                    class="icon-btn danger"
                    type="button"
                    aria-label="Remove this restriction"
                    onclick={() => removeRule(rule)}
                  >
                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M5.5 5.5l9 9m0-9-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
      </details>
    </div>

    <div class="panel panel--wine">
      <p class="section-label">The draw</p>

      {#if view.status === 'open'}
        <h2 class="panel-title">Draw the names</h2>
        <p class="panel-intro">
          One press gives everyone a private match and honours every restriction. If no valid
          arrangement exists, nothing is saved and you will see exactly why.
        </p>
        <div class="draw-cta">
          <button
            class="btn btn-gold"
            type="button"
            onclick={draw}
            disabled={view.participants.length < 2 || busy === 'draw'}
          >
            {#if busy === 'draw'}
              <span class="spinner"></span>
              Drawing…
            {:else}
              Draw the names
            {/if}
          </button>
          <span class="draw-meta">
            {view.participants.length} {view.participants.length === 1 ? 'person' : 'people'} ·
            {rules.length} {rules.length === 1 ? 'restriction' : 'restrictions'}
          </span>
        </div>
        {#if view.participants.length < 2}
          <p class="draw-warning">Add at least two people before drawing.</p>
        {/if}
      {:else if view.pairs}
        <div class="spread">
          <h2 class="panel-title">The names are drawn</h2>
          <span class="tag tag--on-dark">Only you can see this</span>
        </div>
        <p class="panel-intro">
          Everyone else sees only the person they are buying for when they open the share link.
        </p>
        <ul class="rows pair-rows">
          {#each view.pairs as pair (pair.giverId)}
            <li class="row pair-row">
              <span class="row-main">
                <span class="pair-name">{pair.giverName}</span>
                <span class="pair-arrow">gives to</span>
                <span class="pair-name">{pair.receiverName}</span>
              </span>
            </li>
          {/each}
        </ul>
        <div class="reset-row">
          {#if confirmReset}
            <span class="reset-note">Clear every assignment? Claimed names are kept.</span>
            <button class="btn btn-ghost btn-sm" type="button" onclick={reset} disabled={busy === 'reset'}>
              Yes, reset
            </button>
            <button class="btn btn-link" type="button" onclick={() => (confirmReset = false)}>Cancel</button>
          {:else}
            <button class="btn btn-ghost btn-sm" type="button" onclick={() => (confirmReset = true)}>
              Reset the drawing
            </button>
          {/if}
        </div>
      {:else if view.status === 'closed'}
        <h2 class="panel-title">Names not drawn yet</h2>
        <p class="panel-intro">Reopen the drawing below to run it or let people claim their names.</p>
      {/if}
    </div>

    <div class="panel">
      <p class="section-label">Wrap up</p>
      <div class="spread wrap-head">
        <div>
          <h2 class="panel-title">
            {view.status === 'closed' ? 'This drawing is closed' : 'Close the drawing'}
          </h2>
          <p class="panel-intro">
            {view.status === 'closed'
              ? 'The list is locked and nothing is lost. Reopen it to let people claim their names again.'
              : 'Closing locks the list so nobody else can claim a name. Anyone who already has their gift keeps it.'}
          </p>
        </div>
        <button
          class="btn {view.status === 'closed' ? 'btn-primary' : 'btn-quiet'}"
          type="button"
          onclick={toggleClosed}
          disabled={busy === 'status'}
        >
          {view.status === 'closed' ? 'Reopen the drawing' : 'Close the drawing'}
        </button>
      </div>
      <p class="hint wrap-hint">
        {view.status === 'closed'
          ? 'Results, claimed names and restrictions are all still here.'
          : 'You can reopen it at any time.'}
      </p>

      <hr class="divider" />

      <details class="key-details">
        <summary>Your organizer key</summary>
        <p class="hint">
          This key manages the drawing and stays in this browser only. Save it somewhere safe to
          manage the draw from another device.
        </p>
        <div class="share-row key-row">
          <input
            class="input share-input"
            type="text"
            readonly
            value={token}
            onfocus={selectAll}
            aria-label="Organizer key"
          />
          <CopyButton value={token} label="Copy key" copiedLabel="Key copied" />
        </div>
        <div class="btn-row">
          <button class="btn btn-quiet btn-sm" type="button" onclick={forgetKey}>
            Forget this device
          </button>
        </div>
      </details>
    </div>

  {/if}
</div>

<style>
  .organizer {
    padding-top: clamp(16px, 3vw, 30px);
    padding-bottom: 10px;
  }

  .loading-panel {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }

  .dash-head {
    padding: 8px 2px clamp(24px, 3vw, 32px);
  }

  .dash-title {
    font-size: clamp(2.1rem, 5vw, 3.1rem);
    color: var(--cream);
    margin: 12px 0 16px;
    overflow-wrap: anywhere;
  }

  .dash-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .dash-meta .status {
    border-color: rgba(228, 200, 143, 0.34);
    background: rgba(228, 200, 143, 0.1);
    color: var(--gold-light);
  }

  .dash-details {
    margin: 0 0 16px;
    max-width: 54ch;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.06rem;
    color: var(--gold-light);
  }

  .alert.notice {
    margin-bottom: 16px;
    border-color: rgba(228, 200, 143, 0.34);
    background: rgba(228, 200, 143, 0.1);
    color: var(--gold-light);
  }

  .alert.notice--error {
    border-color: rgba(214, 122, 133, 0.44);
    background: rgba(140, 42, 58, 0.26);
    color: #f3cdd2;
  }

  .key-panel {
    margin-top: 12px;
  }

  .key-alert {
    margin-top: 14px;
  }

  .key-form {
    margin-top: 18px;
  }

  .key-hint {
    margin-top: 14px;
  }

  .key-actions {
    margin-top: 20px;
  }

  .link-field {
    margin-top: 18px;
  }

  .link-field .label {
    display: block;
    margin-bottom: 8px;
  }

  .link-field .share-row {
    margin-top: 0;
  }

  .link-hint {
    margin-top: 8px;
  }

  .share-row {
    display: flex;
    gap: 10px;
    margin-top: 18px;
    align-items: stretch;
    flex-wrap: wrap;
  }

  .share-row .share-input {
    flex: 1 1 240px;
    font-family: var(--font-body);
    font-size: 0.88rem;
    color: var(--forest-800);
    background: rgba(255, 253, 246, 0.9);
  }

  .share-row :global(.btn) {
    flex: none;
  }

  .sub-title {
    font-family: var(--font-display);
    font-size: 1.34rem;
    color: var(--forest-900);
  }

  .mini-head {
    margin-bottom: 16px;
  }

  .add-row {
    gap: 10px;
    align-items: flex-end;
  }

  .add-row .field {
    flex: 1 1 200px;
  }

  .add-row .btn {
    padding: 12px 20px;
  }

  .bulk-box {
    margin-top: 14px;
    padding: 16px;
    border-radius: 14px;
    border: 1px dashed rgba(154, 118, 51, 0.36);
    background: rgba(199, 160, 91, 0.07);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .bulk-box .textarea {
    min-height: 132px;
    font-size: 0.92rem;
  }

  .bulk-actions {
    margin-top: 4px;
  }

  .participant-rows,
  .rule-rows {
    margin-top: 14px;
  }

  .participant-empty,
  .rules-empty {
    margin-top: 14px;
  }

  .row-edit {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    flex-wrap: wrap;
  }

  .row-edit .input {
    flex: 1 1 160px;
  }

  .input-sm {
    padding: 9px 12px;
    font-size: 0.9rem;
  }

  .rule-form {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 18px;
    padding: 16px;
    border-radius: 14px;
    border: 1px solid rgba(29, 42, 36, 0.12);
    background: rgba(255, 253, 246, 0.66);
  }

  .rule-form .field {
    flex: 1 1 170px;
  }

  .rule-cannot {
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.05rem;
    color: var(--gold-deep);
    padding-bottom: 13px;
    white-space: nowrap;
  }

  .rule-actions {
    display: flex;
    align-items: center;
    gap: 14px;
    padding-bottom: 4px;
    flex-wrap: wrap;
  }

  .rule-arrow {
    color: var(--gold-deep);
    font-size: 1rem;
  }

  .draw-cta {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
    margin-top: 22px;
  }

  .draw-meta {
    font-size: 0.8rem;
    letter-spacing: 0.06em;
    color: rgba(248, 241, 225, 0.6);
  }

  .draw-warning {
    margin-top: 14px;
    font-size: 0.84rem;
    color: var(--gold-light);
  }

  .pair-rows {
    margin-top: 18px;
  }

  .pair-row {
    border-color: rgba(228, 200, 143, 0.22);
    background: rgba(248, 241, 225, 0.07);
  }

  .pair-row:hover {
    background: rgba(248, 241, 225, 0.1);
    border-color: rgba(228, 200, 143, 0.4);
  }

  .pair-name {
    color: var(--cream);
    font-weight: 500;
    overflow-wrap: anywhere;
  }

  .pair-arrow {
    font-family: var(--font-display);
    font-style: italic;
    font-size: 0.95rem;
    color: rgba(228, 200, 143, 0.8);
  }

  .reset-row {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    margin-top: 20px;
  }

  .reset-note {
    font-size: 0.84rem;
    color: rgba(248, 241, 225, 0.75);
  }

  .rules-details summary {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    cursor: pointer;
    list-style: none;
  }

  .rules-details summary::-webkit-details-marker {
    display: none;
  }

  .rules-summary-title {
    flex: 1;
    min-width: 12ch;
    font-family: var(--font-display);
    font-size: clamp(1.32rem, 2.2vw, 1.6rem);
    color: var(--forest-900);
  }

  .rules-chevron {
    width: 9px;
    height: 9px;
    border-right: 2px solid var(--gold-deep);
    border-bottom: 2px solid var(--gold-deep);
    transform: rotate(45deg) translateY(-2px);
    transition: transform 0.25s var(--ease);
  }

  .rules-details[open] .rules-chevron {
    transform: rotate(225deg) translateY(-2px);
  }

  .rules-hint {
    margin-top: 8px;
  }

  .wrap-head {
    align-items: center;
  }

  .wrap-head .btn {
    flex: none;
  }

  .wrap-hint {
    margin-top: 14px;
  }

  .key-details {
    margin-top: 4px;
  }

  .key-details summary {
    cursor: pointer;
    font-family: var(--font-display);
    font-size: 1.2rem;
    color: var(--forest-900);
    list-style: none;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .key-details summary::-webkit-details-marker {
    display: none;
  }

  .key-details summary::before {
    content: '+';
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid rgba(154, 118, 51, 0.4);
    color: var(--gold-deep);
    font-family: var(--font-body);
    font-size: 0.9rem;
    line-height: 1;
    transition: transform 0.2s var(--ease);
  }

  .key-details[open] summary::before {
    content: '−';
  }

  .key-details .hint {
    margin-top: 12px;
  }

  .key-row {
    margin-top: 12px;
  }

  @media (max-width: 640px) {
    .rule-cannot {
      padding-bottom: 0;
      font-size: 0.95rem;
    }

    .rule-form .field {
      flex: 1 1 100%;
    }

    .add-row .btn {
      flex: 1 1 auto;
    }

    .share-row :global(.btn) {
      flex: 1 1 auto;
    }
  }
</style>
