<!--
  Old address of the glossary page: the glossary now lives in a side panel
  next to the translator, so this opens the translator with the panel open.
-->
<template>
  <div />
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const localePath = useLocalePath()
await navigateTo({ path: localePath('/'), query: { glossary: '1' } }, { replace: true })
</script>
