// reception-navigation.js
// Reception panel navigation and section switching

function switchSection(section) {
    console.log("reception switchSection called:", section);

    /* -----------------------------
       Hide all sections
    ----------------------------- */
    document.querySelectorAll(".section").forEach(sec => {
        sec.classList.remove("active");
    });

    /* -----------------------------
       Show selected section
    ----------------------------- */
    const sectionEl = document.getElementById(section);

    if (sectionEl) {
        sectionEl.classList.add("active");
    } else {
        console.warn("No section element found for:", section);
    }

    /* -----------------------------
       Update sidebar active state
    ----------------------------- */
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    const navItem = document.querySelector(`[data-section="${section}"]`);

    if (navItem) {
        navItem.classList.add("active");
    } else {
        console.warn("No nav item found for:", section);
    }

    /* -----------------------------
       Update page title
    ----------------------------- */
    const titles = {
        dashboard: "Reception Dashboard",
        appointments: "Appointments List",
        patients: "Patients List",
        doctors: "Doctors List",
        beds: "Beds Status",
        reports: "Reports",
        booking: "Book New Appointment",
        outpatient: "Out Patient Booking"
    };

    const titleEl = document.getElementById("pageTitle");

    if (titleEl) {
        titleEl.textContent = titles[section] || "Reception Panel";
    }

    /* -----------------------------
       Load section data
    ----------------------------- */

    if (section === "patients") {
        if (typeof loadPatients === "function") {
            console.log("Loading patients...");
            loadPatients();
        }
    }

    if (section === "doctors") {
        if (typeof loadDoctors === "function") {
            console.log("Loading doctors...");
            loadDoctors();
        }
    }

    if (section === "appointments") {
        if (typeof loadAppointments === "function") {
            console.log("Loading appointments...");
            loadAppointments();
        }
    }

    if (section === "beds") {
        if (typeof loadBeds === "function") {
            console.log("Loading beds...");
            loadBeds();
        }
    }

    if (section === "reports") {
        if (typeof loadReports === "function") {
            console.log("Loading reports...");
            loadReports();
        }
    }

    if (section === "settings") {
        if (typeof loadSettingsRec === "function") {
            console.log("Loading settings...");
            loadSettingsRec();
        }
    }
}