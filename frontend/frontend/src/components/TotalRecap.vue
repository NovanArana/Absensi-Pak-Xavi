<template>
  <div class="fade-in">
    <h3 class="fw-bold mb-4" style="color: #2b3674;">Rekapitulasi Total</h3>
    
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-4 text-muted">Akumulasi Kehadiran Seluruh Siswa</h5>
        <div class="table-responsive">
          <table class="table table-hover align-middle m-0">
            <thead class="table-light">
              <tr class="text-center">
                <th class="text-start">Nama Siswa</th>
                <th class="text-success">Hadir</th>
                <th class="text-warning">Telat</th>
                <th class="text-info">Ijin</th>
                <th class="text-secondary">Sakit</th>
                <th class="text-danger">Alpha</th>
              </tr>
            </thead>
            <tbody class="text-center">
              <tr v-for="s in summaryData" :key="s.id">
                <td class="text-start fw-bold">{{ s.name }}</td>
                <td><span class="badge bg-success-subtle text-success px-3">{{ s.total_hadir || 0 }}</span></td>
                <td><span class="badge bg-warning-subtle text-warning px-3">{{ s.total_telat || 0 }}</span></td>
                <td><span class="badge bg-info-subtle text-info px-3">{{ s.total_ijin || 0 }}</span></td>
                <td><span class="badge bg-secondary-subtle text-secondary px-3">{{ s.total_sakit || 0 }}</span></td>
                <td><span class="badge bg-danger-subtle text-danger px-3">{{ s.total_alpha || 0 }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const summaryData = ref([]);
const loadTotalSummary = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/students-summary');
    summaryData.value = await res.json();
  } catch (err) { console.error(err); }
};
onMounted(loadTotalSummary);
</script>

<style scoped>
.fade-in { animation: fadeIn 0.5s ease-in; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.badge { font-size: 0.9rem; }
</style>