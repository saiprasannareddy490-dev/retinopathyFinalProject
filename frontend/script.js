
console.log("RETINEX AI website loaded successfully!");

// ======================================
// 1. PATIENT REGISTRATION
// ======================================

const patientForm = document.getElementById("patientForm");

if (patientForm) {

    patientForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = document.getElementById("registrationMessage");
        const dashboardLink = document.getElementById("dashboardLink");

        dashboardLink.style.display = "none";

        const patientData = {
            fullName: document.getElementById("fullName").value,
            dateOfBirth: document.getElementById("dateOfBirth").value,
            gender: document.getElementById("gender").value,
            phoneNumber: document.getElementById("phoneNumber").value,
            email: document.getElementById("email").value,
            address: document.getElementById("address").value
        };

        message.textContent = "Registering patient...";
        message.style.color = "#20d5c2";

        try {

            const response = await fetch(
                "http://localhost:8080/api/patients",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(patientData)
                }
            );

            if (!response.ok) {
                throw new Error("Registration failed");
            }

            const savedPatient = await response.json();

            sessionStorage.setItem(
                "patientId",
                savedPatient.id
            );

            message.textContent =
                "Patient registered successfully! Patient ID: " +
                savedPatient.id;

            message.style.color = "#20d5c2";

            dashboardLink.style.display = "inline-block";

            patientForm.reset();

        } catch (error) {

            console.error("Registration error:", error);

            message.textContent =
                "Unable to register. Please check that the backend is running.";

            message.style.color = "#ff7777";
        }

    });

}


// ======================================
// 2. RETINAL IMAGE PREVIEW
// ======================================

const retinaImage = document.getElementById("retinaImage");
const imagePreview = document.getElementById("imagePreview");
const screeningButton = document.getElementById("screeningButton");
const uploadMessage = document.getElementById("uploadMessage");

const resultSection = document.getElementById("resultSection");
const predictionResult = document.getElementById("predictionResult");
const confidenceResult = document.getElementById("confidenceResult");
const heatmapImage = document.getElementById("heatmapImage");
const medicalDisclaimer = document.getElementById("medicalDisclaimer");

if (retinaImage) {

    retinaImage.addEventListener("change", function () {

        const file = retinaImage.files[0];

        imagePreview.innerHTML = "";

        screeningButton.disabled = true;

        uploadMessage.textContent = "";

        if (resultSection) {
            resultSection.style.display = "none";
        }

        if (!file) {

            imagePreview.textContent = "No image selected yet.";

            return;
        }

        if (!file.type.startsWith("image/")) {

            uploadMessage.textContent =
                "Please select an image file.";

            return;
        }

        const imageURL = URL.createObjectURL(file);

        const preview = document.createElement("img");

        preview.src = imageURL;
        preview.alt = "Selected retinal image";
        preview.style.maxWidth = "100%";
        preview.style.maxHeight = "350px";
        preview.style.borderRadius = "12px";

        imagePreview.appendChild(preview);

        screeningButton.disabled = false;

        uploadMessage.textContent =
            "Image selected successfully.";

        uploadMessage.style.color = "#20d5c2";

    });

}


// ======================================
// 3. AI RETINAL IMAGE SCREENING
// ======================================

if (screeningButton) {

    screeningButton.addEventListener("click", async function () {

        const file = retinaImage.files[0];

        if (!file) {

            uploadMessage.textContent =
                "Please select a retinal image first.";

            return;
        }

        screeningButton.disabled = true;

        screeningButton.textContent = "Analysing image...";

        uploadMessage.textContent =
            "Please wait. RETINEX AI is analysing your image.";

        uploadMessage.style.color = "#20d5c2";

        if (resultSection) {
            resultSection.style.display = "none";
        }

        try {

            const formData = new FormData();

            formData.append("image", file);

            const response = await fetch(
                "http://localhost:8080/api/python/predict",
                {
                    method: "POST",
                    body: formData
                }
            );

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(
                    "AI screening failed: " + errorText
                );
            }

            const result = await response.json();

            if (result.status !== "success") {
                throw new Error(
                    result.message || "AI prediction was unsuccessful."
                );
            }

            // Display predicted grade

            const gradeNames = {
                0: "No DR",
                1: "Mild NPDR",
                2: "Moderate NPDR",
                3: "Severe NPDR",
                4: "Proliferative DR"
            };

            const grade = Number(result.predicted_grade);

            const gradeName =
                result.result || gradeNames[grade] || "Unknown grade";

            predictionResult.textContent =
                "Predicted Grade " + grade + " – " + gradeName;

            // Display confidence

            confidenceResult.textContent =
                "Model Confidence: " +
                Number(result.confidence).toFixed(2) + "%";

            // Display Grad-CAM heatmap

            if (result.heatmap) {

                heatmapImage.src =
                    "data:image/jpeg;base64," + result.heatmap;

                heatmapImage.style.display = "block";

            } else {

                heatmapImage.style.display = "none";

            }

            // Display disclaimer

            medicalDisclaimer.textContent =
                result.disclaimer ||
                "Research demonstration only. Not a medical diagnosis.";

            // Show result section

            resultSection.style.display = "block";

            uploadMessage.textContent =
                "AI screening completed successfully!";

            uploadMessage.style.color = "#20d5c2";

            resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            console.error("AI screening error:", error);

            uploadMessage.textContent =
                "Unable to complete screening: " + error.message;

            uploadMessage.style.color = "#ff7777";

        } finally {

            screeningButton.disabled = false;

            screeningButton.textContent =
                "Continue to AI Screening";

        }

    });

}


// ======================================
// 4. LOAD REGISTERED PATIENT DETAILS
// ======================================

const patientInfo = document.getElementById("patientInfo");

if (patientInfo) {

    fetch("http://localhost:8080/api/patients")

        .then(response => {

            if (!response.ok) {
                throw new Error("Unable to load patient details");
            }

            return response.json();

        })

        .then(patients => {

            if (patients.length === 0) {

                patientInfo.textContent =
                    "No registered patients found.";

                return;
            }

            const patientId = sessionStorage.getItem("patientId");

            const patient = patientId
                ? patients.find(p => String(p.id) === patientId)
                : patients[patients.length - 1];

            if (!patient) {

                patientInfo.textContent =
                    "Patient record not found.";

                return;
            }

            patientInfo.innerHTML = `
                <strong>Patient ID:</strong> ${patient.id}<br>
                <strong>Full Name:</strong> ${patient.fullName}<br>
                <strong>Date of Birth:</strong> ${patient.dateOfBirth}<br>
                <strong>Gender:</strong> ${patient.gender}<br>
                <strong>Phone:</strong> ${patient.phoneNumber}<br>
                <strong>Email:</strong> ${patient.email}<br>
                <strong>Address:</strong> ${patient.address}
            `;

        })

        .catch(error => {

            console.error("Patient details error:", error);

            patientInfo.textContent =
                "Unable to load patient details.";

        });

}
