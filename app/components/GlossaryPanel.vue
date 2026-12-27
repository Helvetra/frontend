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
      <div v-if="open" class="fixed inset-0 z-40 bg-neutral-900/20" @click="close" />
    </Transition>
    <Transition
      enter-active-class="transition-transform duration-200 ease-out"
      enter-from-class="translate-x-full"
      leave-active-class="transition-transform duration-150 ease-in"
      leave-to-class="translate-x-full"
    >
      <aside
        v-if="open"
        class="fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-white border-l border-neutral-200 flex flex-col"
        style="box-shadow: -8px 0 40px 0 rgba(218, 41, 28, 0.08);"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('glossary.title')"
        @keydown.esc="close"
      >
        <!-- Header, styled like the translator's language bar -->
        <header class="flex items-center justify-between px-5 py-4 border-b border-neutral-200 bg-neutral-50">
          <div class="flex items-baseline gap-3">
            <h2 class="text-base font-semibold text-neutral-900">{{ $t('glossary.title') }}</h2>
            <span v-if="list" class="text-xs text-neutral-500">
              {{ $t('glossary.count', { used: formatNumber(list.total), max: formatNumber(list.maxEntries) }) }}
            </span>
          </div>
          <button
            type="button"
            class="p-1.5 -mr-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
            :aria-label="$t('glossary.close')"
            @click="close"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto">
          <!-- Terms applied to the current text -->
          <section v-if="applied.length" class="px-5 pt-5">
            <h3 class="text-xs font-medium uppercase tracking-wide text-neutral-500 mb-2">{{ $t('glossary.appliedTitle') }}</h3>
            <ul class="space-y-1.5">
              <li v-for="term in applied" :key="term.source" class="text-sm text-neutral-800">
                <span>{{ term.source }}</span>
                <template v-if="!term.keep">
                  <span class="text-neutral-400 mx-1.5">→</span><span>{{ term.target }}</span>
                </template>
                <span v-else class="ml-2 text-xs text-neutral-500">{{ $t('glossary.keptBadge') }}</span>
                <span v-if="term.found" class="block text-xs text-neutral-500">{{ $t('glossary.writtenAs', { text: term.found }) }}</span>
              </li>
            </ul>
          </section>

          <!-- Full glossary at the limit: invite to upgrade -->
          <div
            v-if="list && list.total >= list.maxEntries && list.maxEntries < 10000"
            class="mx-5 mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-neutral-800"
          >
            {{ $t('glossary.limitReached', { max: list.maxEntries }) }}
            <NuxtLink :to="localePath('/pricing')" class="block mt-1 font-medium text-swiss-red hover:underline" @click="close">
              {{ $t('glossary.upgrade') }} &rarr;
            </NuxtLink>
          </div>

          <!-- Editor -->
          <form v-if="editing" class="mx-5 mt-5 rounded-xl border border-neutral-200 p-4" @submit.prevent="save">
            <p class="text-xs text-neutral-500 mb-3">{{ form.keep ? $t('glossary.keepHint') : $t('glossary.directionHint') }}</p>
            <div class="space-y-2">
              <div v-for="(row, index) in visibleRows" :key="index" class="flex items-center gap-3">
                <div class="w-36 shrink-0">
                  <LanguageDropdown v-model="row.lang" :options="languageOptions" />
                </div>
                <input
                  v-model="row.text"
                  type="text"
                  maxlength="200"
                  class="flex-1 min-w-0 px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-neutral-400"
                  :placeholder="index === 0 ? $t('glossary.termPlaceholder') : $t('glossary.translationPlaceholder')"
                >
                <button
                  v-if="!form.keep && form.rows.length > 2"
                  type="button"
                  class="text-neutral-400 hover:text-neutral-700"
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
              <label class="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                <input v-model="form.keep" type="checkbox" class="rounded border-neutral-300 text-swiss-red focus:ring-swiss-red">
                {{ $t('glossary.keepLabel') }}
              </label>
            </div>
            <p v-if="formError" class="mt-3 text-sm text-red-700">{{ formError }}</p>
            <div class="mt-4 flex items-center gap-3">
              <button
                type="submit"
                :disabled="saving"
                class="px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {{ editingId ? $t('glossary.saveChanges') : $t('glossary.add') }}
              </button>
              <button type="button" class="text-sm text-neutral-600 hover:text-neutral-900" @click="resetForm">
                {{ $t('glossary.cancel') }}
              </button>
            </div>
          </form>

          <!-- Search and new term -->
          <div class="px-5 pt-5 flex items-center gap-3">
            <div class="relative flex-1">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" /></svg>
              <input
                v-model="search"
                type="search"
                class="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-neutral-400"
                :placeholder="$t('glossary.search')"
              >
            </div>
            <button
              v-if="!editing"
              type="button"
              class="shrink-0 px-3 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700"
              @click="startNew"
            >
              + {{ $t('glossary.newTerm') }}
            </button>
          </div>

          <!-- Entries -->
          <div v-if="!list" class="px-5 py-8 text-center text-sm text-neutral-500">{{ $t('auth.loading') }}</div>
          <p v-else-if="list.entries.length === 0" class="px-5 py-8 text-center text-sm text-neutral-500">
            {{ search ? $t('glossary.noResults') : $t('glossary.empty') }}
          </p>
          <ul v-else class="px-2 py-3">
            <li
              v-for="(entry, index) in list.entries"
              :key="entry.id"
              class="group flex items-start justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50"
            >
              <div class="min-w-0 text-sm text-neutral-800">
                <span class="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                  <template v-for="(item, i) in formsOf(entry)" :key="item.code">
                    <span v-if="i > 0" class="text-neutral-300" aria-hidden="true">⇄</span>
                    <span class="whitespace-nowrap"><span class="text-[10px] uppercase text-neutral-400 mr-1">{{ item.code }}</span>{{ item.text }}</span>
                  </template>
                </span>
                <span v-if="entry.keep_untranslated" class="block text-xs text-neutral-500">{{ $t('glossary.keptBadge') }}</span>
                <span v-if="!search && offset + index >= list.appliedEntries" class="block text-xs text-amber-700">{{ $t('glossary.notApplied') }}</span>
              </div>
              <div class="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                <button type="button" class="p-1.5 rounded text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100" :aria-label="$t('glossary.edit')" @click="edit(entry)">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.5-10.5a2.5 2.5 0 00-3.536-3.536L4 16.5V20z" /></svg>
                </button>
                <button type="button" class="p-1.5 rounded text-neutral-500 hover:text-swiss-red hover:bg-red-50" :aria-label="$t('glossary.delete')" @click="remove(entry)">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16" /></svg>
                </button>
              </div>
            </li>
          </ul>

          <div v-if="list && list.total > PAGE" class="flex justify-between px-5 pb-4 text-sm text-neutral-600">
            <button type="button" :disabled="offset === 0" class="disabled:opacity-40" @click="page(-1)">&larr; {{ $t('glossary.previous') }}</button>
            <span class="text-neutral-400">{{ offset + 1 }}–{{ Math.min(offset + PAGE, list.total) }} / {{ list.total }}</span>
            <button type="button" :disabled="offset + PAGE >= list.total" class="disabled:opacity-40" @click="page(1)">{{ $t('glossary.next') }} &rarr;</button>
          </div>
        </div>

        <!-- Footer -->
        <footer class="px-5 py-3 border-t border-neutral-200 bg-neutral-50">
          <div class="flex items-center gap-4 text-sm">
            <button type="button" class="text-neutral-600 hover:text-neutral-900" @click="exportCsv">{{ $t('glossary.export') }}</button>
            <label class="text-neutral-600 hover:text-neutral-900 cursor-pointer">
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

const list = ref<GlossaryList | null>(null)
const search = ref('')
const offset = ref(0)
const editing = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const formError = ref('')
const importMessage = ref('')
const form = reactive({ keep: false, rows: defaultRows() })

const languageOptions = computed(() => LANGUAGES.map(code => ({ value: code, label: t(`languages.${code}`) })))
const visibleRows = computed(() => (form.keep ? form.rows.slice(0, 1) : form.rows))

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
  const query = new URLSearchParams({ offset: String(offset.value), limit: String(PAGE) })
  if (search.value.trim()) query.set('q', search.value.trim())
  const data = await authedFetch<{ entries: Entry[], total: number, max_entries: number, applied_entries: number }>(
    `${config.public.apiBase}/v1/glossary?${query}`
  )
  list.value = { entries: data.entries, total: data.total, maxEntries: data.max_entries, appliedEntries: data.applied_entries }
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
}

function addLanguage() {
  const used = new Set(form.rows.map(r => r.lang))
  form.rows.push({ lang: LANGUAGES.find(code => !used.has(code)) || 'en', text: '' })
}

function edit(entry: Entry) {
  editing.value = true
  editingId.value = entry.id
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
  searchTimer = setTimeout(() => {
    offset.value = 0
    load()
  }, 300)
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
