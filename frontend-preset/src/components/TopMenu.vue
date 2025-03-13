<template>
    <div class="top-menu">
      <button @click="$emit('save')">Save</button>
      <button @click="$emit('undo')">Undo</button>
      <button @click="$emit('redo')">Redo</button>
    </div>
  </template>
  
  <script>
  export default {
    name: 'TopMenu'
  };
  </script>
  
  <style>
  .top-menu {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    background-color: #f5f5f5;
    border-bottom: 1px solid #ccc;
  }
  .top-menu button {
    margin-right: 10px;
  }
  </style>
  