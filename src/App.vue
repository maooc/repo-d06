<script setup lang="ts">
import Canvas from './components/Canvas.vue'
import PropertiesPanel from './components/PropertiesPanel.vue'
import Toolbar from './components/Toolbar.vue'
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <h1>设计对象属性检查器</h1>
      <Toolbar />
    </header>
    <main class="app-main">
      <Canvas />
      <PropertiesPanel />
    </main>
  </div>
</template>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 320px;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background-color: #1f2937;
  color: white;
  border-bottom: 1px solid #374151;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 8px;
}

.app-header h1 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  white-space: nowrap;
}

.app-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

@media (max-width: 768px) {
  .app-header {
    padding: 8px 16px;
  }

  .app-header h1 {
    font-size: 1rem;
  }

  .app-main {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .app-header {
    padding: 8px 12px;
  }

  .app-header h1 {
    font-size: 0.9rem;
  }
}
</style>
