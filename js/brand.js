/* ClimCheck · marque (nom, logo, couleurs du rapport Word)
   Les couleurs de l'appli sont dans css/brand.css ; ici, ce que le code doit connaître. */
window.CC_BRAND = {
  name: "ClimCheck",
  parts: ["Clim", "Check"],          // la 2e partie s'affiche en couleur d'accent
  tagline: "Contrôle après pose",
  // Symbole du logo, dessiné sur une grille de 64 x 64. fg = trait principal, ac = accent.
  symbol: function (fg, ac) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true">'
      + '<path d="M14 24h36M14 32h36M14 40h20" stroke="' + fg + '" stroke-width="4.5" stroke-linecap="round"/>'
      + '<circle cx="46" cy="42" r="7" fill="' + ac + '"/></svg>';
  },
  colors: { fg: "#7fe3f0", accent: "#ff8a6b", iconBg: "#0e1726" },
  // Rapport Word : couleurs en hexadécimal sans #
  report: { band: "0B1B33", bandText: "FFFFFF", bandAccent: "7FE3F0", title: "0B1B33", rule: "1BA7BD", font: "Segoe UI" }
};
