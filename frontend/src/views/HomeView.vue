<script setup lang="ts">
import { ref } from 'vue';
import { analysePage } from '@/api/analysis.ts';

const url = ref('')

const results = ref([])

const onSubmit = async () => {
  try {
    const response = await analysePage({ url: url.value })
    results.value = response.results
  } catch (err) {
    //
    console.error(err)
  }
}
</script>

<template>
  <main>
    <form @submit.prevent="onSubmit">
      <input v-model="url" type="text" />
      <input class="button" type="submit" value="Analisar" />
    </form>
    <div v-if="results.length">Resultado da análise</div>
    <div v-else>Os resultados da análise vão aparecer aqui</div>
    <div class="results">
      <div
        v-for="result in results"
        :key="result.id"
        :class="`result result-${result.status}`"
      >
        <div class="result-title">{{ result.title }}</div>
        <div class="result-body">{{ result.body }}</div>
      </div>
    </div>
  </main>
</template>

<style scoped>
 body {
     font-family: arial;
     font-size: 16px;
 }

 input {
     padding: 5px 15px;
     border-radius: 8px;
     border: 1px solid #000;
 }

 .button {
     color: white;
     font-weight: bold;
     background-color: #9D410F;
     border: none;
     font-size: 12px;
 }

 .results {
     display: flex;
     flex-direction: column;
     gap: 15px;
     width: 400px;
 }

 .result {
     color: white;
     padding: 15px;
     border-radius: 20px;
     /* box-shadow: 2px 2px 2px #ccc; */
 }

 .result-title {
     font-weight: bold;
     font-size: 14px;
 }

 .result-body {
     font-size: 12px;
 }

 .result-ok {
     background-color: green;
 }
 .result-critical {
     background-color: red;
 }
</style>
