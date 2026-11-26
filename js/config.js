/* ClimCheck · réglages
   appVersion : à augmenter à chaque mise en ligne (et dans sw.js), pour que les téléphones prennent la nouvelle version.
   aiEndpoint : adresse du petit service qui fait lire les plaques par l'IA sur le site autonome.
                Vide = pas d'IA : le technicien saisit la référence à la main.
                (Dans claude.ai, l'IA marche sans ce réglage.) */
window.CC_CONFIG = {
  appVersion: "4.1.0",
  aiEndpoint: ""
};
