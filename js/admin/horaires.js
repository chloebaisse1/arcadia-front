document.addEventListener("DOMContentLoaded", async () => {
  const horaireForm = document.getElementById("horaireForm")
  const horaireList = document.getElementById("horaireList")

  let horaires = await fetchHoraires()
  displayHoraires(horaires)

  async function fetchHoraires() {
    try {
      const response = await fetch("http://localhost:8000/api/horaire")
      if (!response.ok) {
        throw new Error("Erreur lors de la récupération des horaires")
      }
      return await response.json()
    } catch (error) {
      console.error("❌ Erreur fetchHoraires :", error)
      return []
    }
  }

  function displayHoraires(horaires) {
    horaireList.innerHTML = ""

    horaires.forEach((horaire) => {
      const row = document.createElement("tr")
      row.innerHTML = `
        <td>${horaire.jour}</td>
        <td>${horaire.ouverture}</td>
        <td>${horaire.fermeture}</td>
        <td>
          <button onclick="editHoraire(${horaire.id})">Modifier</button>
          <button onclick="deleteHoraire(${horaire.id})">Supprimer</button>
        </td>
      `
      horaireList.appendChild(row)
    })
  }

  // Création ou modification d'un horaire
  horaireForm.addEventListener("submit", async (event) => {
    event.preventDefault()

    const formData = new FormData(horaireForm)
    const newHoraire = {
      jour: formData.get("horaireJour"),
      ouverture: formData.get("horaireOuverture"),
      fermeture: formData.get("horaireFermeture"),
    }

    const editId = horaireForm.dataset.editId

    try {
      let response

      if (editId) {
        // Modification
        response = await fetch(`http://localhost:8000/api/horaire/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newHoraire),
        })
        delete horaireForm.dataset.editId
      } else {
        // Création
        response = await fetch("http://localhost:8000/api/horaire", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newHoraire),
        })
      }

      if (!response.ok) {
        throw new Error("Échec de la requête")
      }

      horaires = await fetchHoraires()
      displayHoraires(horaires)
      horaireForm.reset()
    } catch (error) {
      console.error("❌ Erreur lors de l'envoi du formulaire :", error)
    }
  })

  // Suppression
  window.deleteHoraire = async function (id) {
    if (!confirm("Supprimer cet horaire ?")) return

    try {
      const response = await fetch(`http://localhost:8000/api/horaire/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Erreur lors de la suppression")
      }

      horaires = await fetchHoraires()
      displayHoraires(horaires)
    } catch (error) {
      console.error("❌ Erreur suppression :", error)
    }
  }

  // Modification
  window.editHoraire = function (id) {
    const horaire = horaires.find((h) => h.id === id)
    if (!horaire) {
      console.error("❌ Horaire introuvable pour modification")
      return
    }

    document.getElementById("horaireJour").value = horaire.jour
    document.getElementById("horaireOuverture").value = horaire.ouverture
    document.getElementById("horaireFermeture").value = horaire.fermeture
    horaireForm.dataset.editId = id
  }
})
