// admin-analytics.js - Analytics and dashboard functionality

// Global chart variables (shared across admin modules)
let analyticsPatientChart, analyticsAppointmentChart, analyticsRevenueChart, analyticsDepartmentChart, analyticsBedChart;
let appointmentChart;

// Dashboard function
async function loadDashboard() {
    try {
        const response = await fetch('/api/dashboard/stats', { credentials: 'same-origin' });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const stats = await response.json();
        
        // animate numeric stats
        animateStats({
            totalPatients: stats.total_patients || 0,
            totalDoctors: stats.total_doctors || 0,
            scheduledAppointments: stats.scheduled_appointments || 0,
            avgRating: parseFloat(stats.avg_rating || 4.8)
        });

        // build appointment chart - check if element exists first
        const appointmentChartEl = document.getElementById('appointmentChart');
        if (appointmentChartEl && typeof Chart !== 'undefined') {
            const apCtx = appointmentChartEl.getContext('2d');

            const months = (stats.appointment_activity && stats.appointment_activity.length > 0)
                ? stats.appointment_activity.map(r => r.month)
                : ['No Data'];
            const appts = (stats.appointment_activity && stats.appointment_activity.length > 0)
                ? stats.appointment_activity.map(r => r.appointments)
                : [0];

            if (appointmentChart) appointmentChart.destroy();

            appointmentChart = new Chart(apCtx, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [{
                        label: 'Appointments',
                        data: appts,
                        backgroundColor: '#10b981'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: { display: true }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Set default values so page doesn't look blank
        animateStats({
            totalPatients: 0,
            totalDoctors: 0,
            scheduledAppointments: 0,
            avgRating: 4.8
        });
    }
}

async function loadAnalytics() {
    try {
        console.log('✓ loadAnalytics started');
        // refresh all core data
        await Promise.all([loadPatients(), loadDoctors(), loadAppointments(), loadBeds(), loadBilling()]);
        console.log('✓ All data loaded');

        // stats cards
        document.getElementById('analyticsPatients').textContent = patients.length;
        document.getElementById('analyticsDoctors').textContent = doctors.length;
        const availBeds = beds.filter(b => b.status === 'available').length;
        document.getElementById('analyticsBeds').textContent = availBeds;
        const totalRev = billing.filter(b => b.payment_status === 'paid')
                            .reduce((s,b) => s + (parseFloat(b.amount)||0), 0);
        document.getElementById('analyticsRevenue').textContent = totalRev.toFixed(2);
        const now = new Date();
        const monthKey = now.toISOString().slice(0,7);
        const monthlyRev = billing.filter(b => b.payment_status === 'paid' && b.payment_date && b.payment_date.startsWith(monthKey))
                                 .reduce((s,b) => s + (parseFloat(b.amount)||0), 0);
        const monthEl = document.getElementById('analyticsMonthlyRevenue');
        if (monthEl) monthEl.textContent = monthlyRev.toFixed(2);

        // fetch dashboard stats for trend data
        let stats = {patient_trends:[], appointment_activity:[]};
        try {
            const resp = await fetch('/api/dashboard/stats', { credentials: 'same-origin' });
            if (resp.ok) stats = await resp.json();
        } catch(e) { console.warn('could not load analytics stats', e); }

        // patient trends chart
        const patEl = document.getElementById('analyticsPatientChart');
        if (patEl && typeof Chart !== 'undefined') {
            const ctx = patEl.getContext('2d');
            const labels = stats.patient_trends.map(r => r.month);
            const data = stats.patient_trends.map(r => r.count);
            if (analyticsPatientChart) analyticsPatientChart.destroy();
            analyticsPatientChart = new Chart(ctx, {
                type: 'line',
                data: { labels, datasets: [{ label: 'New Patients', data, borderColor:'#3b82f6', fill:false }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // appointment activity chart
        const aptEl = document.getElementById('analyticsAppointmentChart');
        if (aptEl && typeof Chart !== 'undefined') {
            const ctx = aptEl.getContext('2d');
            const labels = stats.appointment_activity.map(r => r.month);
            const data = stats.appointment_activity.map(r => r.appointments);
            if (analyticsAppointmentChart) analyticsAppointmentChart.destroy();
            analyticsAppointmentChart = new Chart(ctx, {
                type: 'bar',
                data: { labels, datasets: [{ label:'Appointments', data, backgroundColor:'#10b981' }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // revenue by month chart built from billing
        const revByMonth = {};
        billing.forEach(b => {
            if (b.payment_status === 'paid' && b.payment_date) {
                const m = b.payment_date.slice(0,7);
                revByMonth[m] = (revByMonth[m]||0) + parseFloat(b.amount||0);
            }
        });
        const revLabels = Object.keys(revByMonth).sort();
        const revData = revLabels.map(m => revByMonth[m]);
        const revEl = document.getElementById('analyticsRevenueChart');
        if (revEl && typeof Chart !== 'undefined') {
            const ctx = revEl.getContext('2d');
            if (analyticsRevenueChart) analyticsRevenueChart.destroy();
            analyticsRevenueChart = new Chart(ctx, {
                type: 'line',
                data: { labels: revLabels, datasets: [{ label:'Revenue', data: revData, borderColor:'#f59e0b', fill:false }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // department overview pie
        const deptCounts = {};
        doctors.forEach(d => {
            const dept = d.department || 'Unknown';
            deptCounts[dept] = (deptCounts[dept]||0) + 1;
        });
        const deptEl = document.getElementById('analyticsDepartmentChart');
        if (deptEl && typeof Chart !== 'undefined') {
            const ctx = deptEl.getContext('2d');
            const labels = Object.keys(deptCounts);
            const data = labels.map(l => deptCounts[l]);
            if (analyticsDepartmentChart) analyticsDepartmentChart.destroy();
            analyticsDepartmentChart = new Chart(ctx, {
                type: 'pie',
                data: { labels, datasets:[{ data, backgroundColor: labels.map((_,i)=>['#3b82f6','#10b981','#f97316','#8b5cf6','#ec4899','#f59e0b'][i%6]) }] },
                options:{responsive:true,maintainAspectRatio:true}
            });
        }

        // bed status distribution
        const statusCounts = {};
        beds.forEach(b => {
            const s = b.status || 'unknown';
            statusCounts[s] = (statusCounts[s]||0) + 1;
        });
        const bedEl = document.getElementById('analyticsBedChart');
        if (bedEl && typeof Chart !== 'undefined') {
            const ctx = bedEl.getContext('2d');
            const labels = Object.keys(statusCounts);
            const data = labels.map(l => statusCounts[l]);
            if (analyticsBedChart) analyticsBedChart.destroy();
            analyticsBedChart = new Chart(ctx, {
                type: 'doughnut',
                data: { labels, datasets:[{ data, backgroundColor:['#10b981','#ef4444','#f59e0b','#6b7280'] }] },
                options:{responsive:true,maintainAspectRatio:true}
            });
        }
    } catch (err) {
        console.error('✗ Error loading analytics:', err);
    }
}