<script setup lang="ts">
// import TheWelcome from '../components/TheWelcome.vue'

import { ref } from 'vue';
import { analysePage } from '@/api/analysis.ts';

const url = ref('')

const results = ref([
  {
    id: "title",
    title: "Título da página vazio",
    body: "O título da página não está presente, o que dificulta o entendimento para quem usa leitores de tela e outros aparelhos de acessibilidade.",
    status: "critical"
  },
  {
    id: "images",
    title: "1 das 4 imagens não possuem texto alternativo",
    body: "Algumas imagens presentes na página não contém o atributo alt (texto alternativo), impedindo que usuários de leitores de tela compreendam o seu conteúdo.",
    status: "critical"
  },
  {
    id: "inputs",
    title: "3 dos 4 inputs não possuem label associado",
    body: "Há campos de formulário (<input>) que não possuem um elemento <label> semanticamente associado, prejudicando a interação e o preenchimento para tecnologias assistivas.",
    status: "critical"
  },

  {
    id: "title",
    title: "Título da página presente",
    body: "O título da página está presente, o que facilita usuários que usam leitores de tela e outros aparelhos de acessibilidade.",
    status: "ok"
  },
  {
    id: "images",
    title: "Todas as 10 imagens possuem texto alternativo",
    body: "Todas as imagens possuem texto alternativo (alt), o que permite que usuários de leitores de tela entendam do que se trata a imagem.",
    status: "ok"
  },
  {
    id: "inputs",
    title: "TOdos os inputs possuem label associado",
    body: "Todos os inputs possuem um elemento <label> semanticamente associado, facilitando o preenchimento para tecnologias assistivas.",
    status: "ok"
  },
])

const onSubmit = async () => {
  try {
    const response = await analysePage({ url: url.value })
    results.value = response.result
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
      <input type="submit" value="Analisar" />
      <div>Resultado da análise</div>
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
    </form>
    <!-- <TheWelcome /> -->
  </main>
</template>

<style scoped>
 input {
     padding: 5px 15px;
     border-radius: 5px;
     border: 1px solid #000;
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
