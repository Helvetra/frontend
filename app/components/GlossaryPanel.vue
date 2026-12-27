<!--
  Glossary side panel.
  Opens from the right edge next to the translator: the terms applied to the
  current text, and the whole glossary to search, add, edit and remove
  (helvetra/frontend#138, #139).
-->
<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-40 bg-black/30" @click="close" />
    </Transition>
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-x-8 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="translate-x-8 opacity-0"
    >
      <!-- Floating card in the translator's style: same border, radius and red glow -->
      <aside
        v-if="open"
        class="fixed z-50 inset-0 sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[460px] bg-white sm:rounded-2xl sm:border border-neutral-200 overflow-hidden flex flex-col"
        style="box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05), 0 0 60px 20px rgba(218, 41, 28, 0.12);"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('glossary.title')"
        @keydown.esc="close"
      >
        <!-- Header, like the translator's language bar -->
        <header class="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3 bg-neutral-50">
          <div class="flex items-center gap-2 min-w-0">
            <svg class="w-4 h-4 shrink-0 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            <h2 class="text-sm font-medium text-neutral-900">{{ $t('glossary.title') }}</h2>
            <span v-if="list" class="text-xs text-neutral-500 truncate">
              {{ $t('glossary.count', { used: formatNumber(list.total), max: formatNumber(list.maxEntries) }) }}
            </span>
          </div>
          <button
            type="button"
            class="p-1.5 -mr-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-colors"
            :aria-label="$t('glossary.close')"
            @click="close"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <!-- Search, full width; the list starts right below it -->
        <div class="px-4 pt-4 pb-2">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" /></svg>
            <input
              v-model="search"
              type="search"
              class="w-full pl-9 pr-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-swiss-red/50"
              :placeholder="$t('glossary.search')"
            >
          </div>
        </div>

        <div ref="scrollArea" class="flex-1 overflow-y-auto">
          <!-- Terms applied to the current text -->
          <section v-if="applied.length" class="mx-4 mt-2 rounded-xl bg-neutral-50 px-4 py-3">
            <h3 class="text-xs font-medium text-neutral-500 mb-2">{{ $t('glossary.appliedTitle') }}</h3>
            <ul class="space-y-1.5">
              <li v-for="term in applied" :key="term.source" class="text-sm text-neutral-800">
                <span>{{ term.source }}</span>
                <template v-if="!term.keep">
                  <span class="text-neutral-400 mx-1.5">→</span><span class="font-medium">{{ term.target }}</span>
                </template>
                <span v-else class="ml-2 text-xs text-neutral-500">{{ $t('glossary.keptBadge') }}</span>
                <span v-if="term.found" class="block text-xs text-neutral-500">{{ $t('glossary.writtenAs', { text: term.found }) }}</span>
              </li>
            </ul>
          </section>

          <!-- Editor -->
          <form v-if="editing" class="mx-4 mt-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm" @submit.prevent="save">
            <p class="text-xs text-neutral-500 mb-3">{{ form.keep ? $t('glossary.keepHint') : $t('glossary.directionHint') }}</p>
            <div class="space-y-2">
              <div v-for="(row, index) in visibleRows" :key="index" class="flex items-center gap-3">
                <div class="w-32 shrink-0">
                  <LanguageDropdown v-model="row.lang" :options="languageOptions" />
                </div>
                <input
                  v-model="row.text"
                  type="text"
                  maxlength="200"
                  class="flex-1 min-w-0 px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-swiss-red/50"
                  :placeholder="index === 0 ? $t('glossary.termPlaceholder') : $t('glossary.translationPlaceholder')"
                >
                <button
                  v-if="!form.keep && form.rows.length > 2"
                  type="button"
                  class="p-1 rounded text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
                  :aria-label="$t('glossary.removeLanguage')"
                  @click="form.rows.splice(index, 1)"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                v-if="!form.keep && form.rows.length < LANGUAGES.length"
                type="button"
                class="text-sm text-swiss-red hover:underline"
                @click="addLanguage"
              >
                + {{ $t('glossary.addLanguage') }}
              </button>
              <label class="flex items-center gap-2 text-sm text-neutral-600 cursor-pointer">
                <input v-model="form.keep" type="checkbox" class="w-4 h-4 rounded border-neutral-300 text-swiss-red focus:ring-swiss-red/50">
                {{ $t('glossary.keepLabel') }}
              </label>
            </div>
            <p v-if="formError" class="mt-3 text-sm text-swiss-red">{{ formError }}</p>
            <div class="mt-4 flex gap-3">
              <button
                type="button"
                class="flex-1 px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors"
                @click="resetForm"
              >
                {{ $t('glossary.cancel') }}
              </button>
              <button
                type="submit"
                :disabled="saving || !canSave"
                class="flex-1 px-4 py-2 text-sm font-medium text-white bg-swiss-red rounded-lg hover:bg-swiss-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-swiss-red"
              >
                {{ editingId ? $t('glossary.saveChanges') : $t('glossary.add') }}
              </button>
            </div>
          </form>

          <!-- Entries -->
          <div v-if="!list" class="px-4 py-8 text-center text-sm text-neutral-500">{{ $t('auth.loading') }}</div>
          <p v-else-if="shownEntries.length === 0" class="px-4 py-8 text-center text-sm text-neutral-500">
            {{ search.trim() ? $t('glossary.noResults') : $t('glossary.empty') }}
          </p>
          <ul v-else class="px-2 pt-1 pb-4">
            <li
              v-for="(entry, index) in shownEntries"
              :key="entry.id"
              class="group flex items-start justify-between gap-3 px-2 py-2.5 rounded-lg hover:bg-neutral-50 transition-colors"
            >
              <div class="min-w-0 text-sm text-neutral-800">
                <span class="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <template v-for="(item, i) in formsOf(entry)" :key="item.code">
                    <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span v-if="i > 0" class="text-neutral-300" aria-hidden="true">⇄</span>
                      <span class="px-1.5 py-px rounded bg-neutral-100 text-[10px] font-medium uppercase text-neutral-500">{{ item.code }}</span>{{ item.text }}
                    </span>
                  </template>
                </span>
                <span v-if="entry.keep_untranslated" class="block mt-1 text-xs text-neutral-500">{{ $t('glossary.keptBadge') }}</span>
                <span v-if="!search.trim() && offset + index >= list.appliedEntries" class="block mt-1 text-xs text-amber-600">{{ $t('glossary.notApplied') }}</span>
              </div>
              <div class="flex shrink-0 gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                <button type="button" class="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-colors" :aria-label="$t('glossary.edit')" @click="edit(entry)">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.5-10.5a2.5 2.5 0 00-3.536-3.536L4 16.5V20z" /></svg>
                </button>
                <button type="button" class="p-1.5 rounded-lg text-neutral-500 hover:text-swiss-red hover:bg-swiss-red/10 transition-colors" :aria-label="$t('glossary.delete')" @click="remove(entry)">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16" /></svg>
                </button>
              </div>
            </li>
          </ul>

          <div v-if="list && list.total > PAGE" class="flex items-center justify-between px-4 pb-4 text-sm text-neutral-600">
            <button type="button" :disabled="offset === 0" class="px-3 py-1.5 rounded-lg hover:bg-neutral-100 disabled:opacity-40" @click="page(-1)">&larr; {{ $t('glossary.previous') }}</button>
            <span class="text-xs text-neutral-400">{{ offset + 1 }}–{{ Math.min(offset + PAGE, list.total) }} / {{ list.total }}</span>
            <button type="button" :disabled="offset + PAGE >= list.total" class="px-3 py-1.5 rounded-lg hover:bg-neutral-100 disabled:opacity-40" @click="page(1)">{{ $t('glossary.next') }} &rarr;</button>
          </div>
        </div>

        <!-- Footer, like the translator's: grey action buttons, then the note -->
        <footer class="px-4 py-3 border-t border-neutral-200 bg-neutral-50">
          <!-- Main action, always visible; at the limit the same place explains
               why and invites to upgrade -->
          <div v-if="atLimit" class="mb-3 rounded-xl border border-swiss-red/20 bg-swiss-red/5 px-4 py-3 text-sm text-neutral-800">
            <p class="font-medium">{{ $t('glossary.errors.GLOSSARY_LIMIT_REACHED') }}</p>
            <template v-if="list && list.maxEntries < 10000">
              <p class="mt-1 text-neutral-600">{{ $t('glossary.limitReached', { max: list.maxEntries }) }}</p>
              <NuxtLink
                :to="localePath('/pricing')"
                class="mt-3 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-swiss-red text-white font-medium hover:bg-swiss-red-dark transition-colors"
                @click="close"
              >
                {{ $t('glossary.upgrade') }} &rarr;
              </NuxtLink>
            </template>
          </div>
          <button
            v-else
            type="button"
            :disabled="editing && !editingId"
            class="mb-3 w-full flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-swiss-red text-white text-sm font-medium hover:bg-swiss-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            @click="startNew"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
            {{ $t('glossary.newTerm') }}
          </button>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200 text-neutral-700 hover:bg-neutral-300 transition-colors text-sm font-medium"
              @click="exportCsv"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" /></svg>
              {{ $t('glossary.export') }}
            </button>
            <label class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200 text-neutral-700 hover:bg-neutral-300 transition-colors text-sm font-medium cursor-pointer">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M17 8l-5-5-5 5M12 3v12" /></svg>
              {{ $t('glossary.import') }}
              <input type="file" accept=".csv,text/csv" class="hidden" @change="importCsv">
            </label>
            <span v-if="importMessage" class="text-xs text-neutral-500">{{ importMessage }}</span>
          </div>
          <p class="mt-2 text-xs text-neutral-500">{{ $t('glossary.privacyNote') }}</p>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { GlossaryTerm } from '../composables/useTranslation'

interface Entry {
  id: string
  forms: Record<string, string>
  keep_untranslated: boolean
}

interface GlossaryList {
  entries: Entry[]
  total: number
  maxEntries: number
  appliedEntries: number
}

const props = withDefaults(defineProps<{
  open: boolean
  applied?: GlossaryTerm[]
}>(), {
  applied: () => [],
})
const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const LANGUAGES = ['de', 'gsw', 'fr', 'it', 'en', 'rm', 'sq', 'pt', 'es', 'hr', 'sr']
const PAGE = 100

const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()
const { authedFetch } = useAuth()
const glossaryVersion = useState('glossary-version', () => 0)

const list = ref<GlossaryList | null>(null)
const search = ref('')
// True when the whole glossary fits in one page: search then filters in the
// browser as you type, without asking the server.
const allLoaded = ref(false)
let loadSeq = 0
const offset = ref(0)
const editing = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const formError = ref('')
const importMessage = ref('')
const form = reactive({ keep: false, rows: defaultRows() })

const languageOptions = computed(() => LANGUAGES.map(code => ({ value: code, label: t(`languages.${code}`) })))
const shownEntries = computed(() => {
  const entries = list.value?.entries ?? []
  const needle = search.value.trim().toLocaleLowerCase()
  if (!needle || !allLoaded.value) return entries
  return entries.filter(entry => Object.values(entry.forms).some(text => text.toLocaleLowerCase().includes(needle)))
})
const visibleRows = computed(() => (form.keep ? form.rows.slice(0, 1) : form.rows))
const atLimit = computed(() => !!list.value && list.value.total >= list.value.maxEntries)
// Saving needs the term in two languages, or one term kept as written.
const canSave = computed(() => {
  const filled = new Set(visibleRows.value.filter(row => row.text.trim()).map(row => row.lang))
  return filled.size >= (form.keep ? 1 : 2)
})
const scrollArea = ref<HTMLElement | null>(null)

function close() {
  emit('update:open', false)
}

function defaultRows() {
  const first = LANGUAGES.includes(locale.value) ? locale.value : 'de'
  const second = first === 'fr' ? 'de' : 'fr'
  return [{ lang: first, text: '' }, { lang: second, text: '' }]
}

function formsOf(entry: Entry) {
  return Object.entries(entry.forms).map(([code, text]) => ({ code, text }))
}

function formatNumber(n: number): string {
  return n.toLocaleString(locale.value === 'en' ? 'en' : 'de-CH')
}

function errorText(e: unknown): string {
  const code = (e as { data?: { error?: { code?: string } } })?.data?.error?.code
  const known = ['GLOSSARY_LIMIT_REACHED', 'GLOSSARY_DUPLICATE', 'GLOSSARY_INVALID_ENTRY', 'GLOSSARY_TERM_TOO_LONG', 'GLOSSARY_IMPORT_INVALID', 'GLOSSARY_IMPORT_TOO_LARGE']
  return code && known.includes(code) ? t(`glossary.errors.${code}`) : t('glossary.errors.generic')
}

async function load() {
  const seq = ++loadSeq
  const q = allLoaded.value ? '' : search.value.trim()
  const query = new URLSearchParams({ offset: String(offset.value), limit: String(PAGE) })
  if (q) query.set('q', q)
  const data = await authedFetch<{ entries: Entry[], total: number, max_entries: number, applied_entries: number }>(
    `${config.public.apiBase}/v1/glossary?${query}`
  )
  // A slower answer to an older search must not replace a newer one.
  if (seq !== loadSeq) return
  list.value = { entries: data.entries, total: data.total, maxEntries: data.max_entries, appliedEntries: data.applied_entries }
  if (!q && offset.value === 0) allLoaded.value = data.total <= PAGE
}

function resetForm() {
  editing.value = false
  editingId.value = null
  form.keep = false
  form.rows = defaultRows()
  formError.value = ''
}

function startNew() {
  resetForm()
  editing.value = true
  scrollArea.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

function addLanguage() {
  const used = new Set(form.rows.map(r => r.lang))
  form.rows.push({ lang: LANGUAGES.find(code => !used.has(code)) || 'en', text: '' })
}

function edit(entry: Entry) {
  editing.value = true
  editingId.value = entry.id
  scrollArea.value?.scrollTo({ top: 0, behavior: 'smooth' })
  form.keep = entry.keep_untranslated
  form.rows = formsOf(entry).map(({ code, text }) => ({ lang: code, text }))
  if (!form.keep && form.rows.length < 2) addLanguage()
  formError.value = ''
}

async function save() {
  const forms: Record<string, string> = {}
  for (const row of visibleRows.value) {
    if (row.text.trim()) forms[row.lang] = row.text.trim()
  }
  saving.value = true
  formError.value = ''
  try {
    const url = `${config.public.apiBase}/v1/glossary${editingId.value ? `/${editingId.value}` : ''}`
    await authedFetch(url, { method: editingId.value ? 'PUT' : 'POST', body: { forms, keep_untranslated: form.keep } })
    glossaryVersion.value++
    resetForm()
    await load()
  } catch (e) {
    formError.value = errorText(e)
  } finally {
    saving.value = false
  }
}

async function remove(entry: Entry) {
  await authedFetch(`${config.public.apiBase}/v1/glossary/${entry.id}`, { method: 'DELETE' })
  glossaryVersion.value++
  if (editingId.value === entry.id) resetForm()
  await load()
}

async function exportCsv() {
  const csv = await authedFetch<string>(`${config.public.apiBase}/v1/glossary/export`, { responseType: 'text' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'helvetra-glossary.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

async function importCsv(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  importMessage.value = ''
  try {
    const result = await authedFetch<{ created: number, skipped: number }>(
      `${config.public.apiBase}/v1/glossary/import`,
      { method: 'POST', body: await file.text(), headers: { 'Content-Type': 'text/csv' } }
    )
    importMessage.value = t('glossary.imported', { created: result.created, skipped: result.skipped })
    if (result.created) glossaryVersion.value++
    offset.value = 0
    await load()
  } catch (e) {
    importMessage.value = errorText(e)
  }
}

function page(direction: number) {
  offset.value = Math.max(0, offset.value + direction * PAGE)
  load()
}

let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer)
  if (allLoaded.value) return
  searchTimer = setTimeout(() => {
    offset.value = 0
    load()
  }, 250)
})

// Load when opened, and keep the page from scrolling behind the panel.
watch(() => props.open, (isOpen) => {
  if (import.meta.client) document.body.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) load()
}, { immediate: true })
onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})
</script>
