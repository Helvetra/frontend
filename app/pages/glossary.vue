<!--
  Personal glossary page.
  Lets a signed-in user decide how terms are translated, or keep them as
  written, within the plan's entry limit (helvetra/frontend#138).
-->
<template>
  <div class="max-w-3xl mx-auto px-4 py-8 md:py-12">
    <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
      <h1 class="text-2xl font-bold text-neutral-900">{{ $t('glossary.title') }}</h1>
      <span v-if="list" class="text-sm text-neutral-500">
        {{ $t('glossary.count', { used: formatNumber(list.total), max: formatNumber(list.maxEntries) }) }}
      </span>
    </div>
    <p class="text-neutral-600 mb-6">{{ $t('glossary.intro') }}</p>

    <!-- Basic limit reached: invite to upgrade -->
    <div
      v-if="list && list.total >= list.maxEntries && list.maxEntries < 10000"
      class="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex flex-wrap items-center justify-between gap-3"
    >
      <span class="text-sm text-amber-900">{{ $t('glossary.limitReached', { max: list.maxEntries }) }}</span>
      <NuxtLink
        :to="localePath('/pricing')"
        class="px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700"
      >
        {{ $t('glossary.upgrade') }}
      </NuxtLink>
    </div>

    <!-- Add or edit an entry -->
    <form
      class="bg-white border border-neutral-200 rounded-lg p-5 mb-6"
      @submit.prevent="save"
    >
      <h2 class="font-semibold text-neutral-900 mb-3">
        {{ editingId ? $t('glossary.editTitle') : $t('glossary.addTitle') }}
      </h2>

      <label class="flex items-center gap-2 text-sm text-neutral-700 mb-4">
        <input v-model="form.keep" type="checkbox" class="rounded border-neutral-300">
        {{ $t('glossary.keepLabel') }}
      </label>

      <div class="space-y-2">
        <div v-for="(row, index) in visibleRows" :key="index" class="flex gap-2">
          <select
            v-model="row.lang"
            class="w-44 shrink-0 px-2 py-2 border border-neutral-300 rounded text-sm bg-white"
            :aria-label="$t('glossary.language')"
          >
            <option v-for="code in LANGUAGES" :key="code" :value="code">{{ $t(`languages.${code}`) }}</option>
          </select>
          <input
            v-model="row.text"
            type="text"
            maxlength="200"
            class="flex-1 min-w-0 px-3 py-2 border border-neutral-300 rounded text-sm"
            :placeholder="index === 0 ? $t('glossary.termPlaceholder') : $t('glossary.translationPlaceholder')"
          >
          <button
            v-if="!form.keep && form.rows.length > 2"
            type="button"
            class="px-2 text-neutral-400 hover:text-neutral-700"
            :aria-label="$t('glossary.removeLanguage')"
            @click="form.rows.splice(index, 1)"
          >
            &times;
          </button>
        </div>
      </div>

      <button
        v-if="!form.keep && form.rows.length < LANGUAGES.length"
        type="button"
        class="mt-2 text-sm text-swiss-red hover:underline"
        @click="addLanguage"
      >
        + {{ $t('glossary.addLanguage') }}
      </button>

      <p v-if="formError" class="mt-3 text-sm text-red-700">{{ formError }}</p>

      <div class="mt-4 flex gap-3">
        <button
          type="submit"
          :disabled="saving"
          class="px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50"
        >
          {{ editingId ? $t('glossary.saveChanges') : $t('glossary.add') }}
        </button>
        <button v-if="editingId" type="button" class="text-sm text-neutral-600 hover:underline" @click="resetForm">
          {{ $t('glossary.cancel') }}
        </button>
      </div>
    </form>

    <!-- Entries -->
    <section class="bg-white border border-neutral-200 rounded-lg">
      <div class="flex flex-wrap items-center gap-3 p-4 border-b border-neutral-100">
        <input
          v-model="search"
          type="search"
          class="flex-1 min-w-[10rem] px-3 py-2 border border-neutral-300 rounded text-sm"
          :placeholder="$t('glossary.search')"
        >
        <button type="button" class="text-sm text-neutral-700 hover:underline" @click="exportCsv">
          {{ $t('glossary.export') }}
        </button>
        <label class="text-sm text-neutral-700 hover:underline cursor-pointer">
          {{ $t('glossary.import') }}
          <input type="file" accept=".csv,text/csv" class="hidden" @change="importCsv">
        </label>
      </div>

      <p v-if="importMessage" class="px-4 pt-3 text-sm text-neutral-700">{{ importMessage }}</p>

      <div v-if="!list" class="p-6 text-center text-neutral-500">{{ $t('auth.loading') }}</div>
      <div v-else-if="list.entries.length === 0" class="p-6 text-center text-neutral-500">
        {{ search ? $t('glossary.noResults') : $t('glossary.empty') }}
      </div>
      <ul v-else class="divide-y divide-neutral-100">
        <li v-for="(entry, index) in list.entries" :key="entry.id" class="p-4 flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap gap-x-3 gap-y-1">
              <span v-for="(text, code) in entry.forms" :key="code" class="text-sm text-neutral-900">
                <span class="text-xs uppercase text-neutral-400 mr-1">{{ code }}</span>{{ text }}
              </span>
            </div>
            <div class="mt-1 flex gap-2">
              <span v-if="entry.keep_untranslated" class="text-xs text-neutral-500">{{ $t('glossary.keptBadge') }}</span>
              <span
                v-if="!search && offset + index >= list.appliedEntries"
                class="text-xs text-amber-700"
              >{{ $t('glossary.notApplied') }}</span>
            </div>
          </div>
          <div class="flex gap-3 shrink-0 text-sm">
            <button type="button" class="text-neutral-600 hover:underline" @click="edit(entry)">{{ $t('glossary.edit') }}</button>
            <button type="button" class="text-red-700 hover:underline" @click="remove(entry)">{{ $t('glossary.delete') }}</button>
          </div>
        </li>
      </ul>

      <div v-if="list && list.total > PAGE" class="flex justify-between p-4 border-t border-neutral-100 text-sm">
        <button type="button" :disabled="offset === 0" class="disabled:opacity-40" @click="page(-1)">&larr; {{ $t('glossary.previous') }}</button>
        <span class="text-neutral-500">{{ offset + 1 }}–{{ Math.min(offset + PAGE, list.total) }} / {{ list.total }}</span>
        <button type="button" :disabled="offset + PAGE >= list.total" class="disabled:opacity-40" @click="page(1)">{{ $t('glossary.next') }} &rarr;</button>
      </div>
    </section>

    <p class="mt-4 text-xs text-neutral-500">{{ $t('glossary.privacyNote') }}</p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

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

const LANGUAGES = ['de', 'gsw', 'fr', 'it', 'en', 'rm', 'sq', 'pt', 'es', 'hr', 'sr']
const PAGE = 100

const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()
const { authedFetch } = useAuth()

const list = ref<GlossaryList | null>(null)
const search = ref('')
const offset = ref(0)
const editingId = ref<string | null>(null)
const saving = ref(false)
const formError = ref('')
const importMessage = ref('')
const form = reactive({ keep: false, rows: defaultRows() })

const visibleRows = computed(() => (form.keep ? form.rows.slice(0, 1) : form.rows))

function defaultRows() {
  // The interface language first, then the other national languages.
  const first = LANGUAGES.includes(locale.value) ? locale.value : 'de'
  const second = first === 'fr' ? 'de' : 'fr'
  return [{ lang: first, text: '' }, { lang: second, text: '' }]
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
  editingId.value = null
  form.keep = false
  form.rows = defaultRows()
  formError.value = ''
}

function addLanguage() {
  const used = new Set(form.rows.map(r => r.lang))
  form.rows.push({ lang: LANGUAGES.find(code => !used.has(code)) || 'en', text: '' })
}

function edit(entry: Entry) {
  editingId.value = entry.id
  form.keep = entry.keep_untranslated
  form.rows = Object.entries(entry.forms).map(([lang, text]) => ({ lang, text }))
  if (!form.keep && form.rows.length < 2) addLanguage()
  formError.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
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

onMounted(load)

useHead({
  title: () => `${t('glossary.title')} - Helvetra`,
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>
