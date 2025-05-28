import Route from "./Route.js"
import { allRoutes, websiteName } from "./allRoutes.js"

// Création d'une route pour la page 404 (page introuvable)
const route404 = new Route("404", "Page introuvable", "/pages/404.html", [])

// Fonction pour récupérer la route correspondant à une URL donnée
const getRouteByUrl = (url) => {
  let currentRoute = allRoutes.find((r) => r.url === url)
  return currentRoute || route404
}

// Fonction pour charger le contenu de la page
const LoadContentPage = async () => {
  const path = window.location.hash || "#/"

  // Récupération de l'URL actuelle
  const actualRoute = getRouteByUrl(path)

  // Vérification des droits d'accès à la page
  const allRolesArray = actualRoute.authorize

  if (allRolesArray.length > 0) {
    if (allRolesArray.includes("disconnected")) {
      if (isConnected()) {
        window.location.replace("#/")
        return
      }
    } else {
      const roleUser = getRole()
      if (!allRolesArray.includes(roleUser)) {
        window.location.replace("#/")
        return
      }
    }
  }

  // Récupération du contenu HTML de la route
  const html = await fetch(actualRoute.pathHtml).then((data) => data.text())

  // Ajout du contenu HTML à l'élément avec l'ID "main-page"
  document.getElementById("main-page").innerHTML = html

  // Ajout du contenu JavaScript s'il existe
  if (actualRoute.pathJS !== "") {
    // Supprimer l'ancien script s'il existe
    const oldScript = document.getElementById("dynamic-script")
    if (oldScript) oldScript.remove()

    // Créer et insérer un nouveau script
    const scriptTag = document.createElement("script")
    scriptTag.setAttribute("type", "module") // ou "text/javascript" si besoin
    scriptTag.setAttribute("src", actualRoute.pathJS + `?v=${Date.now()}`) // éviter le cache
    scriptTag.setAttribute("id", "dynamic-script")
    document.body.appendChild(scriptTag)
  }

  // Changement du titre de la page
  document.title = actualRoute.title + " - " + websiteName

  // Afficher et masquer les éléments selon les rôles
  showAndHideElementsForRoles()
}

// Fonction pour gérer les événements de routage (clic sur les liens)
const routeEvent = (event) => {
  event = event || window.event
  event.preventDefault()
  // Mise à jour de l'URL dans l'historique du navigateur
  window.history.pushState({}, "", event.target.href)
  // Chargement du contenu de la nouvelle page
  LoadContentPage()
}

// Gestion de l'événement de retour en arrière dans l'historique du navigateur
window.onpopstate = LoadContentPage
// Assignation de la fonction routeEvent à la propriété route de la fenêtre
window.route = routeEvent
// Chargement du contenu de la page au chargement initial
LoadContentPage()
