<script setup lang="ts">
import { ref } from 'vue';
import { analysePage } from '@/api/analysis.ts';

const url = ref('')
const loading = ref(false)

const results = ref([])

const onSubmit = async () => {
  results.value = []
  loading.value = true
  try {
    const response = await analysePage({ url: url.value })
    results.value = response.results
  } catch (err) {
    const defaultMessage = 'Ocorreu um erro ao processar esta URL. Tente novamente mais tarde.'
    const userMessage = err?.response?.data?.error?.user_message || defaultMessage
    alert(userMessage)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main>
    <h1>Teste de acessibilidade</h1>
    <img
      src="https://www.handtalk.me/br/wp-content/uploads/sites/8/2025/01/banner-hero-desktop.png"
      alt="Menina e Hugo do Hand Talk acenando"
      width="400px"
    />
    <form class="form-analise" @submit.prevent="onSubmit">
      <label for="input-url">URL da página:</label>
      <input id="input-url" v-model="url" type="text" placeholder="https://www.google.com" />
      <input class="button" type="submit" :value="loading ? 'Analisando' : 'Analisar'" :disabled="loading" />
    </form>
    <h2 v-if="results.length">Resultado da análise</h2>
    <h2 v-else>Os resultados da análise vão aparecer abaixo</h2>
    <div class="results">
      <div
        v-for="result in results"
        :key="result.id"
        :class="`result result-${result.status}`"
      >
        <div class="result-title">{{ result.title }}</div>
        <div class="result-body">{{ result.body }}</div>

        <br v-if="result.elements.length">
        <div class="result-element" v-for="el in result.elements">Linha {{ el.startLine }}, coluna {{ el.startCol }}: {{ el.html }}</div>
      </div>
    </div>
  </main>
</template>

<style scoped>
 body {
     font-family: sans-serif;
     font-size: 16px;
 }

 main {
     width: 600px;
     max-width: 100%;
     margin: 0 auto;
     display: flex;
     flex-direction: column;
     align-items: center;
     gap: 10px;
 }

 input {
     padding: 5px 15px;
     border-radius: 8px;
     border: none;
     font-size: 16px;
 }

 input[type=text] {
     /* background-color: #ccc3; */
     border: 1px solid #ccc;
     border-radius: 11px;
 }

 .form-analise {
     display: flex;
     gap: 15px;
     align-items: center;
 }

 .button {
     color: white;
     font-weight: bold;
     background-color: #9D410F;
     border: none;
     cursor: pointer;
 }

 .results {
     display: flex;
     flex-direction: column;
     gap: 15px;
 }

 .result {
     color: white;
     padding: 15px;
     border-radius: 20px;
     /* box-shadow: 2px 2px 2px #ccc; */
 }

 .result-title {
     font-weight: bold;
     font-size: 18px;
     padding: 5px 0;
 }

 .result-body {
     font-size: 16px;
 }

 .result-element {
     padding: 5px 0;
     font-family: monospace;
     font-size: 14px;
 }

 .result-ok {
     background-color: green;
 }
 .result-critical {
     background-color: red;
 }
</style>
