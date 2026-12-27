<!--
  Main translation interface component.
  Auto-translates with two-phase debounce: 500ms loading indicator, 1000ms API call.
-->
<template>
  <div class="bg-white rounded-2xl border border-neutral-200 overflow-hidden" style="box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05), 0 0 60px 20px rgba(218, 41, 28, 0.12);">
    <!-- Language selectors row -->
    <div class="grid grid-cols-3 items-center border-b border-neutral-200 px-4 py-3 bg-neutral-50">
      <!-- Source language (hidden until text is entered) -->
      <div class="justify-self-start">
        <Transition
          enter-active-class="transition ease-out duration-200"
          enter-from-class="opacity-0 -translate-x-2"
          enter-to-class="opacity-100 translate-x-0"
          leave-active-class="transition ease-in duration-150"
          leave-from-class="opacity-100 translate-x-0"
          leave-to-class="opacity-0 -translate-x-2"
        >
          <LanguageDropdown
            v-if="showSourceDropdown"
            v-model="sourceLanguage"
            :options="languageOptions"
          />
        </Transition>
      </div>

      <!-- Swap button (only visible when source dropdown is shown) -->
      <div class="justify-self-center">
        <Transition
          enter-active-class="transition ease-out duration-200"
          enter-from-class="opacity-0 scale-75"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition ease-in duration-150"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-75"
        >
          <button
            v-if="showSourceDropdown"
            type="button"
            :title="$t('translate.swap')"
            class="p-3 md:p-2 rounded-full hover:bg-neutral-200 transition-colors text-neutral-500 hover:text-neutral-700"
            :disabled="isLoading"
            @click="swapLanguages"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>
        </Transition>
      </div>

      <!-- Target language -->
      <div class="justify-self-end">
        <LanguageDropdown
          v-model="targetLanguage"
          :options="languageOptions"
          align="right"
        />
      </div>
    </div>

    <!-- Toolbar: glossary on the left (helvetra/frontend#139), formality and
         dialect on the right -->
    <div
      v-if="showFormalityToggle || isAuthenticated"
      class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 border-b border-neutral-200 bg-neutral-50/50"
    >
      <div v-if="isAuthenticated" class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-medium text-neutral-700 hover:bg-neutral-200/60 hover:text-neutral-900 transition-colors"
          @click="glossaryOpen = true"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          {{ $t('glossary.title') }}
          <span
            v-if="glossaryEnabled && visibleTerms.length"
            class="min-w-4 h-4 px-1 rounded-full bg-swiss-red text-white text-[10px] leading-4 text-center"
          >{{ visibleTerms.length }}</span>
        </button>
        <label class="inline-flex items-center gap-2 text-neutral-500 cursor-pointer select-none">
          <span class="relative inline-flex h-4 w-7 shrink-0 items-center">
            <input v-model="glossaryEnabled" type="checkbox" class="peer sr-only" :aria-label="$t('glossary.useInTranslator')">
            <span class="absolute inset-0 rounded-full bg-neutral-300 transition-colors peer-checked:bg-swiss-red" />
            <span class="absolute left-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform peer-checked:translate-x-3" />
          </span>
          {{ $t('glossary.useInTranslator') }}
          <span
            v-if="glossaryEnabled && targetLanguage === 'gsw'"
            class="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-neutral-200 text-neutral-700"
          >{{ $t('glossary.beta') }}</span>
        </label>
        <span v-if="glossaryEnabled && visibleTerms.length" class="flex flex-wrap items-center gap-1.5 text-neutral-600">
          <span
            v-for="term in visibleTerms.slice(0, 2)"
            :key="term.source"
            class="px-2 py-0.5 rounded-full bg-white border border-neutral-200"
          >{{ term.keep ? term.source : `${term.source} → ${term.target}` }}</span>
          <button
            v-if="visibleTerms.length > 2"
            type="button"
            class="text-swiss-red hover:underline"
            @click="glossaryOpen = true"
          >{{ $t('glossary.moreApplied', { count: visibleTerms.length - 2 }) }}</button>
        </span>
      </div>

      <div v-if="showFormalityToggle" class="ml-auto flex flex-wrap items-center justify-end gap-4">
      <!-- Formality toggle -->
      <div class="flex items-center gap-2">
        <span class="text-xs text-neutral-500">{{ $t('formality.label') }}:</span>
        <div class="flex rounded-lg bg-neutral-200/50 p-0.5">
          <button
            type="button"
            class="px-3 py-1 text-xs font-medium rounded-md transition-colors"
            :class="formality === 'informal'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'"
            @click="setFormality('informal')"
          >
            {{ $t('formality.informal') }}
          </button>
          <button
            type="button"
            class="px-3 py-1 text-xs font-medium rounded-md transition-colors"
            :class="formality === 'formal'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'"
            @click="setFormality('formal')"
          >
            {{ $t('formality.formal') }}
          </button>
        </div>
      </div>

      <!-- Dialect selector (only for Swiss German) -->
      <div v-if="showDialectSelector" class="flex items-center gap-2">
        <span class="text-xs text-neutral-500">{{ $t('dialect.label') }}:</span>
        <select
          :value="dialect"
          class="text-xs font-medium bg-white border border-neutral-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-swiss-red focus:border-transparent"
          @change="setDialect(($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="d in SWISS_DIALECTS"
            :key="d.code"
            :value="d.code"
          >
            {{ d.label }}
          </option>
        </select>
      </div>
      </div>
    </div>

    <!-- Text areas -->
    <div class="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
      <!-- Source text -->
      <div class="flex flex-col h-56 md:h-96">
        <textarea
          ref="sourceTextarea"
          v-model="sourceText"
          :placeholder="$t('translate.placeholder')"
          class="flex-1 w-full p-4 resize-none border-none focus:outline-none focus:ring-0 text-neutral-900 placeholder-neutral-400"
          @focus="scrollIntoViewOnMobile"
        />
        <!-- Source footer: clear button and character count -->
        <div class="flex items-center justify-between px-2 py-2">
          <button
            v-if="sourceText"
            type="button"
            :title="$t('translate.clear')"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200 text-neutral-700 hover:bg-neutral-300 transition-colors"
            @click="clearText"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span class="text-sm font-medium">{{ $t('translate.clear') }}</span>
          </button>
          <div v-else />
          <!-- Limit unknown (still loading or fetch failed): show only the
               count rather than pretending the user is on the 400-char plan. -->
          <div
            class="text-xs"
            :class="charLimit !== null && sourceText.length > charLimit ? 'text-red-500 font-medium' : 'text-neutral-400'"
          >
            {{ sourceText.length.toLocaleString() }}<template v-if="charLimit !== null"> / {{ charLimit.toLocaleString() }}</template>
          </div>
        </div>
      </div>

      <!-- Target text -->
      <div class="relative bg-neutral-50 h-56 md:h-96">
        <!-- Scrollable content area -->
        <div ref="outputContainer" class="h-full overflow-y-auto p-4 pb-12">
          <!-- Verification overdue: the Basic plan resumes once the email
               address is verified (helvetra/backend#149) -->
          <div
            v-if="error === 'EMAIL_VERIFICATION_REQUIRED' && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4 max-w-sm">
              <p class="text-sm text-neutral-700 mb-3">{{ $t('verification.limitedNotice') }}</p>
              <NuxtLink
                :to="localePath('/account')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('verification.verifyCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Registration invite for character limit (anonymous users) -->
          <div
            v-else-if="error === 'TEXT_TOO_LONG' && !isAuthenticated && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4">
              <p class="text-sm text-neutral-700 mb-3">{{ $t('limits.wantMore') }}</p>
              <NuxtLink
                :to="localePath('/register')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('limits.registerCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
              <p class="text-xs text-neutral-500 mt-2">
                {{ $t('limits.alreadyAccount') }}
                <NuxtLink :to="localePath('/login')" class="text-swiss-red hover:underline">
                  {{ $t('limits.loginLink') }}
                </NuxtLink>
              </p>
            </div>
          </div>

          <!-- Upgrade invite for character limit (authenticated free users) -->
          <div
            v-else-if="error === 'TEXT_TOO_LONG' && isAuthenticated && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4">
              <p class="text-sm text-neutral-700 mb-3">{{ $t('limits.wantMorePro') }}</p>
              <NuxtLink
                :to="localePath('/pricing')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('limits.upgradeCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Registration invite when anonymous use hits the weekly limit
               or its 4-week period is over (anonymous users) -->
          <div
            v-else-if="(error === 'WEEKLY_LIMIT_EXCEEDED' || error === 'SIGNUP_REQUIRED') && !isAuthenticated && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4">
              <p class="text-sm text-neutral-700 mb-3">
                {{ error === 'SIGNUP_REQUIRED' ? $t('limits.trialEnded') : $t('limits.weeklyLimitReached') }}
              </p>
              <NuxtLink
                :to="localePath('/register')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('limits.registerCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
              <p class="text-xs text-neutral-500 mt-2">
                {{ $t('limits.alreadyAccount') }}
                <NuxtLink :to="localePath('/login')" class="text-swiss-red hover:underline">
                  {{ $t('limits.loginLink') }}
                </NuxtLink>
              </p>
            </div>
          </div>

          <!-- Usage-limit card for authenticated users. Free users get an
               upgrade CTA; Helvetra+ and B2B users get an honest explanation
               (no "Upgrade to Helvetra+" — they're already on a paid plan). -->
          <div
            v-else-if="(error === 'WEEKLY_LIMIT_EXCEEDED' || error === 'USAGE_LIMIT_EXCEEDED' || error === 'RATE_LIMITED') && isAuthenticated && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4">
              <p class="text-sm text-neutral-700 mb-3">{{ $t('limits.usageLimitReached') }}</p>
              <NuxtLink
                v-if="!isPaidSubscriber"
                :to="localePath('/pricing')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('limits.upgradeCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
              <p v-else class="text-xs text-neutral-500">
                {{ $t('limits.paidPlanLimitNote') }}
              </p>
            </div>
          </div>

          <!-- Registration invite for rate limit (anonymous users) -->
          <div
            v-else-if="error === 'RATE_LIMITED' && !isAuthenticated && !isLoading"
            class="h-full flex items-center justify-center"
          >
            <div class="text-center px-4">
              <p class="text-sm text-neutral-700 mb-3">{{ $t('limits.weeklyLimitReached') }}</p>
              <NuxtLink
                :to="localePath('/register')"
                class="inline-flex items-center gap-2 px-4 py-2 bg-swiss-red text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                {{ $t('limits.registerCta') }}
                <span aria-hidden="true">&rarr;</span>
              </NuxtLink>
              <p class="text-xs text-neutral-500 mt-2">
                {{ $t('limits.alreadyAccount') }}
                <NuxtLink :to="localePath('/login')" class="text-swiss-red hover:underline">
                  {{ $t('limits.loginLink') }}
                </NuxtLink>
              </p>
            </div>
          </div>

          <template v-else>
            <!-- Existing translation (pulses subtly when loading) -->
            <div
              v-if="targetText"
              class="text-neutral-900 whitespace-pre-wrap"
              :class="{ 'animate-pulse-subtle': isPendingTranslation || isLoading }"
            >{{ targetText }}</div>

            <!-- Skeleton loading (flows naturally below text) -->
            <div
              v-if="isPendingTranslation || isLoading"
              class="space-y-2"
              :class="{ 'mt-3': targetText }"
            >
              <div class="h-3 bg-neutral-200/60 rounded animate-pulse w-3/4" />
              <div class="h-3 bg-neutral-200/60 rounded animate-pulse w-5/6" />
              <div class="h-3 bg-neutral-200/60 rounded animate-pulse w-1/2" />
            </div>
          </template>
        </div>

        <!-- Subtle connection-error or busy indicator (does not replace translation) -->
        <div
          v-if="(error === 'CONNECTION_ERROR' || error === 'SERVICE_BUSY') && !isLoading"
          class="absolute bottom-2 left-3 flex items-center gap-1.5 text-xs text-neutral-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
          </svg>
          <span>{{ $t(`errors.${error}`) }}</span>
        </div>

        <!-- Backend rejected the translation (post-translation validator).
             Distinct from a network error — the request succeeded, the
             output was unsafe to ship (e.g. name substitution, placeholder
             leak). See helvetra/backend#115, #116. -->
        <div
          v-if="error === 'TRANSLATION_REJECTED' && !isLoading"
          class="absolute bottom-2 left-3 flex items-center gap-1.5 text-xs text-neutral-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <span>{{ $t('errors.TRANSLATION_REJECTED') }}</span>
        </div>

        <!-- Bottom actions: feedback and copy -->
        <div
          v-if="targetText && !isLoading && !errorReplacesOutput"
          class="absolute bottom-2 right-2 flex items-center gap-1"
        >
          <!-- Feedback buttons -->
          <div v-if="!feedbackSubmitted" class="flex items-center gap-1 mr-2">
            <button
              type="button"
              :title="$t('feedback.like')"
              class="p-3 md:p-2 rounded-lg hover:bg-neutral-200 transition-colors text-neutral-400 hover:text-green-600"
              @click="handleFeedback('like')"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
              </svg>
            </button>
            <button
              type="button"
              :title="$t('feedback.dislike')"
              class="p-3 md:p-2 rounded-lg hover:bg-neutral-200 transition-colors text-neutral-400 hover:text-red-600"
              @click="handleFeedback('dislike')"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
              </svg>
            </button>
          </div>
          <!-- Feedback submitted confirmation -->
          <span v-else class="text-xs text-green-600 font-medium mr-2">
            {{ $t('feedback.thanks') }}
          </span>

          <!-- Copy button -->
          <button
            type="button"
            :title="$t('translate.copy')"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors"
            :class="copied
              ? 'bg-green-100 text-green-700'
              : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'"
            @click="copyTranslation"
          >
            <svg v-if="!copied" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span class="text-sm font-medium">{{ copied ? $t('translate.copied') : $t('translate.copy') }}</span>
          </button>
        </div>
      </div>
    </div>

    <GlossaryPanel v-if="isAuthenticated" v-model:open="glossaryOpen" :applied="glossaryEnabled ? visibleTerms : []" />

    <!-- Feedback modal -->
    <FeedbackModal
      :is-open="showFeedbackModal"
      :vote="pendingVote"
      :source-text="sourceText"
      :source-lang="sourceLanguage"
      :translated-text="targetText"
      :target-lang="targetLanguage"
      @close="showFeedbackModal = false"
      @submitted="onFeedbackSubmitted"
    />
  </div>
</template>

<script setup lang="ts">
// Optional presets let landing pages render the translator pre-configured for
// a specific language pair / dialect (e.g. /english-to-swiss-german). Each is
// applied at setup so it holds during SSR too (deterministic, no hydration
// mismatch). A preset field is authoritative: it overrides saved preferences
// so the box always matches the page it's on. Omitted props = current
// homepage behaviour (defaults + localStorage).
const props = withDefaults(defineProps<{
  initialSource?: string
  initialTarget?: string
  initialDialect?: string
  initialFormality?: 'informal' | 'formal'
}>(), {
  initialSource: undefined,
  initialTarget: undefined,
  initialDialect: undefined,
  initialFormality: undefined,
})

const { translate, translateIncremental, backoffRemainingMs, isLoading, error, glossaryEnabled, glossaryVersion, appliedTerms } = useTranslation()

// Terms from earlier requests stay in the list; show only those that still
// occur in the text.
const visibleTerms = computed(() => {
  const text = sourceText.value.toLowerCase()
  return [...appliedTerms.value.values()].filter(t =>
    text.includes((t.found ?? t.source).toLowerCase().slice(0, 4))
  )
})

// The panel opens from the button, or from a link with ?glossary=1 (the
// account page and the old /glossary address point there).
const glossaryOpen = ref(false)
const route = useRoute()
onMounted(() => {
  const saved = localStorage.getItem('helvetra_glossary_enabled')
  if (saved !== null) glossaryEnabled.value = saved === 'true'
  if (route.query.glossary === '1') glossaryOpen.value = true
})
// Switching the glossary on or off translates the current text again.
watch(glossaryEnabled, (value) => {
  localStorage.setItem('helvetra_glossary_enabled', String(value))
  debouncedTranslate()
})
// Terms changed in the panel apply once it closes, so editing several terms
// costs one new translation, not one per change.
let versionAtOpen = glossaryVersion.value
watch(glossaryOpen, (isOpen) => {
  if (isOpen) versionAtOpen = glossaryVersion.value
  else if (glossaryVersion.value !== versionAtOpen && glossaryEnabled.value) debouncedTranslate()
})
const { submitFeedback, hasStoredConsent } = useFeedback()
const { isAuthenticated, user } = useAuth()

// Tier and per-request limit come from one shared source so the counter,
// the upgrade wall, and length validation can never disagree. charLimit is
// null while unknown (loading or fetch failed) — the UI degrades honestly
// instead of pretending the user is on the anonymous 400-char plan.
const { charLimit, isPaidTier, ensureLoaded } = useTierLimits()
ensureLoaded()

// Helvetra+ subscribers shouldn't see "Upgrade to Helvetra+" on the
// quota-exceeded card — they're already on the highest consumer plan.
// Same for B2B subscribers using the consumer translator. Only `free`
// users get the upgrade CTA. Falls back to the session's tier while the
// limits fetch is still pending.
const isPaidSubscriber = computed(
  () => isPaidTier.value
    || (isAuthenticated.value && !!user.value?.tier && user.value.tier !== 'free'),
)
const { detectLanguage } = useLanguageDetection()
const localePath = useLocalePath()

// Errors that take over the output panel with a friendly card. Other errors
// keep the previous translation visible and only show a subtle indicator.
const ERRORS_REPLACING_OUTPUT = ['TEXT_TOO_LONG', 'WEEKLY_LIMIT_EXCEEDED', 'SIGNUP_REQUIRED', 'USAGE_LIMIT_EXCEEDED', 'RATE_LIMITED', 'EMAIL_VERIFICATION_REQUIRED'] as const
const errorReplacesOutput = computed(
  () => !!error.value && (ERRORS_REPLACING_OUTPUT as readonly string[]).includes(error.value)
)

const STORAGE_KEY_SOURCE = 'helvetra_source_lang'
const STORAGE_KEY_TARGET = 'helvetra_target_lang'
const STORAGE_KEY_FORMALITY = 'helvetra_formality'
const STORAGE_KEY_DIALECT = 'helvetra_dialect'

// Languages with T-V distinction (informal/formal address)
// Client detections the model double-checks (close language pairs)
const LLM_VERIFIED_DETECTIONS = ['de', 'it', 'fr', 'hr', 'sr']

const FORMALITY_LANGUAGES = ['de', 'gsw', 'fr', 'it', 'rm', 'sq', 'pt', 'es', 'hr', 'sr']

// Swiss German dialects
const SWISS_DIALECTS = [
  { code: 'bern', label: 'Bärndütsch' },
  { code: 'zurich', label: 'Züritüütsch' },
  { code: 'basel', label: 'Baseldytsch' },
  { code: 'stgallen', label: 'Sanggallerdütsch' },
  { code: 'wallis', label: 'Walliserdütsch' },
  { code: 'luzern', label: 'Luzärndütsch' },
]

// Minimum characters before attempting language detection
const MIN_CHARS_FOR_DETECTION = 15

// Maximum LLM detection calls per session (cost control)
const MAX_LLM_DETECTIONS_PER_SESSION = 10

const sourceLanguage = ref(props.initialSource ?? 'de')
const targetLanguage = ref(props.initialTarget ?? 'en')
const sourceText = ref('')
const targetText = ref('')
const copied = ref(false)
const formality = ref<'informal' | 'formal'>(props.initialFormality ?? 'informal')
const dialect = ref(props.initialDialect ?? 'bern')  // Default to Bärndütsch
const sourceTextarea = ref<HTMLTextAreaElement | null>(null)
const outputContainer = ref<HTMLDivElement | null>(null)

// Language detection state
const userOverrodeSource = ref(false)
const detectedLanguage = ref<string | null>(null)

// LLM detection session counter (for Swiss German vs German disambiguation)
const llmDetectionCount = ref(0)
const pendingLlmDetection = ref(false)

// Show source language dropdown after detection or manual override — and
// immediately when a landing page presets the source, so the pair is visible
// up front (e.g. "English -> Swiss German") rather than hidden until typing.
const showSourceDropdown = computed(() =>
  props.initialSource != null || userOverrodeSource.value || detectedLanguage.value !== null
)

/**
 * Scroll textarea into view on mobile when keyboard appears.
 */
function scrollIntoViewOnMobile() {
  if (import.meta.client && window.innerWidth < 768 && sourceTextarea.value) {
    // Small delay to let keyboard appear
    setTimeout(() => {
      sourceTextarea.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 300)
  }
}

/**
 * Scroll output container to bottom after translation completes.
 */
function scrollOutputToBottom() {
  nextTick(() => {
    if (outputContainer.value) {
      outputContainer.value.scrollTop = outputContainer.value.scrollHeight
    }
  })
}

// Show formality toggle only for languages with T-V distinction
const showFormalityToggle = computed(() =>
  FORMALITY_LANGUAGES.includes(targetLanguage.value)
)

// Show dialect selector only when target is Swiss German
const showDialectSelector = computed(() => targetLanguage.value === 'gsw')

// Feedback state
const showFeedbackModal = ref(false)
const pendingVote = ref<'like' | 'dislike'>('like')
const feedbackSubmitted = ref(false)

// Load saved preferences from localStorage. A field the page explicitly
// preset is left untouched so the box keeps matching the landing page; only
// non-preset fields fall back to the user's saved preference.
onMounted(() => {
  if (import.meta.client) {
    if (props.initialSource == null) {
      const savedSource = localStorage.getItem(STORAGE_KEY_SOURCE)
      if (savedSource && availableLanguages.some(l => l.code === savedSource)) {
        sourceLanguage.value = savedSource
      }
    }
    if (props.initialTarget == null) {
      const savedTarget = localStorage.getItem(STORAGE_KEY_TARGET)
      if (savedTarget && availableLanguages.some(l => l.code === savedTarget)) {
        targetLanguage.value = savedTarget
      }
    }
    if (props.initialFormality == null) {
      const savedFormality = localStorage.getItem(STORAGE_KEY_FORMALITY)
      if (savedFormality === 'informal' || savedFormality === 'formal') {
        formality.value = savedFormality
      }
    }
    if (props.initialDialect == null) {
      const savedDialect = localStorage.getItem(STORAGE_KEY_DIALECT)
      if (savedDialect && SWISS_DIALECTS.some(d => d.code === savedDialect)) {
        dialect.value = savedDialect
      }
    }
  }
})

// Persist preferences to localStorage
function saveLanguagePreferences() {
  if (import.meta.client) {
    localStorage.setItem(STORAGE_KEY_SOURCE, sourceLanguage.value)
    localStorage.setItem(STORAGE_KEY_TARGET, targetLanguage.value)
    localStorage.setItem(STORAGE_KEY_FORMALITY, formality.value)
    localStorage.setItem(STORAGE_KEY_DIALECT, dialect.value)
  }
}

// Set formality and trigger re-translation through the debounced path so
// rapid toggling can't stack concurrent requests.
function setFormality(value: 'informal' | 'formal') {
  formality.value = value
  saveLanguagePreferences()
  debouncedTranslate()
}

// Set dialect and trigger re-translation (debounced, same reason).
function setDialect(value: string) {
  dialect.value = value
  saveLanguagePreferences()
  debouncedTranslate()
}

const availableLanguages = [
  { code: 'en' },
  { code: 'de' },
  { code: 'gsw' },
  { code: 'fr' },
  { code: 'it' },
  { code: 'rm' },
  { code: 'sq' },
  { code: 'pt' },
  { code: 'es' },
  { code: 'hr' },
  { code: 'sr' },
]

const { t } = useI18n()
const languageOptions = computed(() =>
  availableLanguages.map(lang => ({
    value: lang.code,
    label: t(`languages.${lang.code}`),
  }))
)

// Two-phase debounce timers
let loadingIndicatorTimer: ReturnType<typeof setTimeout> | null = null
let apiCallTimer: ReturnType<typeof setTimeout> | null = null

// Shows loading spinner before API call (visual feedback while typing)
const isPendingTranslation = ref(false)

async function performTranslation() {
  isPendingTranslation.value = false
  if (!sourceText.value.trim()) {
    targetText.value = ''
    return
  }

  // Only send formality for languages that support it
  const effectiveFormality = FORMALITY_LANGUAGES.includes(targetLanguage.value)
    ? formality.value
    : 'auto'

  // When franc detected German and we haven't exceeded the LLM quota, use the
  // whole-text auto-detect path to disambiguate (e.g. German vs Swiss German).
  const shouldUseLlmDetection =
    pendingLlmDetection.value &&
    llmDetectionCount.value < MAX_LLM_DETECTIONS_PER_SESSION

  // Only pass dialect when translating to Swiss German
  const effectiveDialect = targetLanguage.value === 'gsw' ? dialect.value : null

  // Auto-detect needs the whole-text endpoint (it returns the detected source
  // and the partial endpoint requires an explicit source). Otherwise translate
  // incrementally, so editing one sentence only retranslates that sentence.
  const result = shouldUseLlmDetection
    ? await translate(
        sourceText.value,
        'auto',
        targetLanguage.value,
        effectiveFormality,
        effectiveDialect
      )
    : await translateIncremental(
        sourceText.value,
        sourceLanguage.value,
        targetLanguage.value,
        effectiveFormality,
        effectiveDialect
      )

  if (result !== null) {
    targetText.value = result.translation

    // Handle LLM-detected source language
    if (result.detected_source_lang && shouldUseLlmDetection) {
      llmDetectionCount.value++
      pendingLlmDetection.value = false

      // Update detected language if different from client-side detection
      if (result.detected_source_lang !== detectedLanguage.value) {
        detectedLanguage.value = result.detected_source_lang
        sourceLanguage.value = result.detected_source_lang

        // Make sure target is different
        if (result.detected_source_lang === targetLanguage.value) {
          targetLanguage.value = result.detected_source_lang === 'en' ? 'de' : 'en'
        }
      }
    }

    scrollOutputToBottom()
  } else if (error.value === 'SERVICE_BUSY') {
    scheduleBusyRetry()
  }
}

// The translation service is shared by everyone, so when it is busy, retry
// once its back-off has passed, spread over a few seconds so clients that
// were refused together don't all come back at the same moment. Typing
// cancels this and takes over. See helvetra/infra#21.
function scheduleBusyRetry() {
  if (apiCallTimer) {
    clearTimeout(apiCallTimer)
  }
  apiCallTimer = setTimeout(() => {
    performTranslation()
  }, backoffRemainingMs() + Math.random() * 5000)
}

function debouncedTranslate() {
  // Clear both timers when user types
  if (loadingIndicatorTimer) {
    clearTimeout(loadingIndicatorTimer)
  }
  if (apiCallTimer) {
    clearTimeout(apiCallTimer)
  }
  isPendingTranslation.value = false

  // Don't show loading for empty text. Also reset any sticky error so
  // the user can start a fresh attempt after clearing the box.
  if (!sourceText.value.trim()) {
    targetText.value = ''
    error.value = null
    return
  }

  // Don't fire requests we know will fail server-side validation.
  // The character counter already turns red to signal the limit.
  // When the limit is unknown, send anyway and let the backend decide.
  if (charLimit.value !== null && sourceText.value.length > charLimit.value) {
    return
  }

  // After a quota refusal the server will keep saying no. Stop hammering
  // /translate on every keystroke; the limit card stays visible until the
  // user clears the box or signs in. See helvetra/frontend#104.
  if (
    error.value === 'WEEKLY_LIMIT_EXCEEDED'
    || error.value === 'SIGNUP_REQUIRED'
    || error.value === 'USAGE_LIMIT_EXCEEDED'
    || error.value === 'RATE_LIMITED'
  ) {
    return
  }

  // Scale the API debounce by length: short phrases want quick feedback,
  // longer text benefits from a longer pause since typing takes longer.
  // See helvetra/frontend#21.
  const apiDelay = apiDebounceDelay(sourceText.value.length)

  // Phase 1: Show loading indicator shortly before the API call fires.
  loadingIndicatorTimer = setTimeout(() => {
    isPendingTranslation.value = true
  }, Math.max(apiDelay - 500, 0))

  // Phase 2: Trigger API call after the debounce window of inactivity.
  apiCallTimer = setTimeout(() => {
    performTranslation()
  }, apiDelay)
}

// Length-based debounce: <50 chars 500ms, 50-200 1000ms, >200 1500ms.
function apiDebounceDelay(length: number): number {
  if (length < 50) return 500
  if (length <= 200) return 1000
  return 1500
}

/**
 * Attempt to detect the source language from input text.
 * When franc detects German, flags for LLM verification to distinguish German from Swiss German.
 */
function tryDetectLanguage() {
  // Skip if user has manually selected a language
  if (userOverrodeSource.value) return

  // Need enough text for reliable detection
  if (sourceText.value.length < MIN_CHARS_FOR_DETECTION) return

  const detected = detectLanguage(sourceText.value, targetLanguage.value)
  if (detected && detected !== detectedLanguage.value) {
    detectedLanguage.value = detected
    // Update source language to detected language
    sourceLanguage.value = detected
    // Make sure target is different
    if (detected === targetLanguage.value) {
      targetLanguage.value = detected === 'en' ? 'de' : 'en'
    }

    // Trigger LLM verification where the client detector confuses close languages:
    // German could be Swiss German, Italian/French could be Romansh, and
    // Croatian and Serbian are often indistinguishable in Latin script.
    // Only if we haven't exceeded the session quota
    if (LLM_VERIFIED_DETECTIONS.includes(detected) && llmDetectionCount.value < MAX_LLM_DETECTIONS_PER_SESSION) {
      pendingLlmDetection.value = true
    }
  }
}

// Watch for changes that trigger translation and detection
watch(sourceText, (newText) => {
  debouncedTranslate()

  // Reset detection state when text is cleared
  if (!newText.trim()) {
    detectedLanguage.value = null
    userOverrodeSource.value = false
    pendingLlmDetection.value = false
  } else {
    // Try to detect language
    tryDetectLanguage()
  }
})

watch(sourceLanguage, (newLang, oldLang) => {
  // If user selects same language as target, swap them
  if (newLang === targetLanguage.value) {
    targetLanguage.value = oldLang
  }

  // Mark as user override if changed manually (not from detection)
  if (detectedLanguage.value !== null && newLang !== detectedLanguage.value) {
    userOverrodeSource.value = true
  }

  saveLanguagePreferences()
  // Through the debounced path: a language change while typing (or while a
  // request is in flight) must not race a second request alongside it.
  debouncedTranslate()
})
watch(targetLanguage, (newLang, oldLang) => {
  // If user selects same language as source, swap them
  if (newLang === sourceLanguage.value) {
    sourceLanguage.value = oldLang
  }
  saveLanguagePreferences()
  debouncedTranslate()
})

function swapLanguages() {
  const tempLang = sourceLanguage.value
  sourceLanguage.value = targetLanguage.value
  targetLanguage.value = tempLang

  const tempText = sourceText.value
  sourceText.value = targetText.value
  targetText.value = tempText

  saveLanguagePreferences()
}

/**
 * Clear both source and translated text.
 */
function clearText() {
  sourceText.value = ''
  targetText.value = ''
}

/**
 * Handle feedback button click.
 */
async function handleFeedback(vote: 'like' | 'dislike') {
  pendingVote.value = vote

  // If user has stored consent, submit directly
  if (hasStoredConsent()) {
    const success = await submitFeedback({
      vote,
      consent: true,
      sourceText: sourceText.value,
      sourceLang: sourceLanguage.value,
      translatedText: targetText.value,
      targetLang: targetLanguage.value,
    })
    if (success) {
      feedbackSubmitted.value = true
      resetFeedbackAfterDelay()
    }
  } else {
    // Show consent modal
    showFeedbackModal.value = true
  }
}

/**
 * Called when feedback is submitted via modal.
 */
function onFeedbackSubmitted() {
  feedbackSubmitted.value = true
  resetFeedbackAfterDelay()
}

/**
 * Reset feedback state after showing confirmation.
 */
function resetFeedbackAfterDelay() {
  setTimeout(() => {
    feedbackSubmitted.value = false
  }, 3000)
}

async function copyTranslation() {
  if (!targetText.value) return

  try {
    await navigator.clipboard.writeText(targetText.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = targetText.value
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}

// Cleanup on unmount
onUnmounted(() => {
  if (loadingIndicatorTimer) {
    clearTimeout(loadingIndicatorTimer)
  }
  if (apiCallTimer) {
    clearTimeout(apiCallTimer)
  }
})
</script>
