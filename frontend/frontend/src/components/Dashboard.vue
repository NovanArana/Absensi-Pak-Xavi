<template>
  <div class="container-fluid p-0">
    <h3 class="fw-bold mb-5" style="color: #2b3674;">Dashboard Utama</h3>

    <div class="row g-4">
      <div class="col-lg-8">
        <div class="row g-3 justify-content-center">
          <div v-for="stat in dashboardStats" :key="stat.status" class="col-6 col-md-4">
            <div class="card border-0 shadow-sm p-3 rounded-4 bg-white text-center">
              <small class="text-muted fw-bold mb-2">{{ stat.status.toUpperCase() }}</small>
              <div class="chart-container" style="position: relative; height: 120px; width: 120px; margin: 0 auto;">
                <canvas :id="'chart-' + stat.status"></canvas>
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
                  <h5 class="fw-bold m-0" :class="getTextColor(stat.status)">{{ stat.percentage }}%</h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="card border-0 shadow-sm p-4 rounded-4 text-white h-100" style="background: linear-gradient(135deg, #4318ff 0%, #9011ff 100%);">
          <h5 class="fw-bold mb-4"><i class="bi bi-info-circle me-2"></i>Status Sistem</h5>
          <div class="d-flex justify-content-between border-bottom pb-2 mb-3">
              <span>Database</span> <span class="badge bg-success">Connected</span>
          </div>
          <div class="d-flex justify-content-between border-bottom pb-2 mb-3">
              <span>Server</span> <span>Port 5000</span>
          </div>
          <div class="mt-4">
            <small class="opacity-75">Total Entri Absensi:</small>
            <h2 class="fw-bold">{{ totalRecords }}</h2>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import Chart from 'chart.js/auto';

const dashboardStats = ref([]);
const totalRecords = ref(0);
let chartInstances = {};

const loadData = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/dashboard-stats');
    const data = await res.json();
    dashboardStats.value = data.stats;
    totalRecords.value = data.total;
    await nextTick();
    renderCharts();
  } catch (err) {
    console.error(err);
  }
};

const renderCharts = () => {
  dashboardStats.value.forEach(stat => {
    const canvasId = 'chart-' + stat.status;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (chartInstances[canvasId]) chartInstances[canvasId].destroy();

    const ctx = canvas.getContext('2d');
    const val = parseFloat(stat.percentage);

    chartInstances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [val, val === 0 ? 100 : 100 - val],
          backgroundColor: [val === 0 ? '#f0f2f5' : getBgColorCode(stat.status), '#f0f2f5'],
          borderWidth: 0,
        }]
      },
      options: { cutout: '80%', plugins: { legend: { display: false } }, responsive: true, maintainAspectRatio: false }
    });
  });
};

const getBgColorCode = (s) => ({ 'Hadir': '#198754', 'Telat': '#ffc107', 'Ijin': '#0dcaf0', 'Sakit': '#6c757d', 'Alpha': '#dc3545' })[s];
const getTextColor = (s) => ({ 'Hadir': 'text-success', 'Telat': 'text-warning', 'Ijin': 'text-info', 'Sakit': 'text-secondary', 'Alpha': 'text-danger' })[s];

onMounted(loadData);
</script>