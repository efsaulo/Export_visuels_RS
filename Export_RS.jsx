// Export visuels RS - InDesign
var doc = app.activeDocument;
var fileName = doc.name.replace(/\.indd$/i, "");
var folderRS = Folder(doc.filePath + "/RS");
if (!folderRS.exists) folderRS.create();

// Fonction pour obtenir le nom d'une page
function getPageName(page) {
    try {
        // Récupérer le calque NOM
        var nomCalque = doc.layers.itemByName("NOM");
        if (!nomCalque.isValid) {
            alert("Le calque 'NOM' n'existe pas!");
            return "";
        }

        // Activer le calque et le rendre visible si nécessaire
        nomCalque.locked = false;
        nomCalque.visible = true;

        // Obtenir tous les blocs de texte de la page
        var pageItems = page.allPageItems;
        
        // Parcourir tous les éléments de la page
        for (var i = 0; i < pageItems.length; i++) {
            var item = pageItems[i];
            if (item instanceof TextFrame && item.itemLayer === nomCalque) {
                if (item.contents && item.contents.length > 0) {
                    return item.contents.replace(/^\s+|\s+$/g, '');
                }
            }
        }
    } catch(e) {
        alert("Erreur lors de la lecture du nom de la page " + page.name + ": " + e.toString());
    }
    return "";
}

// Création de la boîte de dialogue
var dialog = new Window("dialog", "Sélection des pages à exporter");
dialog.orientation = "column";
dialog.alignChildren = "left";

// Panneau avec scroll pour les checkboxes
var panel = dialog.add("panel", undefined, "Pages disponibles");
panel.alignChildren = "left";
var scrollGroup = panel.add("group");
scrollGroup.maximumSize.height = 300;
scrollGroup.orientation = "column";
scrollGroup.alignChildren = "left";
scrollGroup.spacing = 5;

// Tableau pour stocker les checkboxes
var checkboxes = [];

// Création des checkboxes pour chaque page
for (var i = 0; i < doc.pages.length; i++) {
    var page = doc.pages[i];
    var nomPage = getPageName(page);
    
    // Si aucun nom n'est trouvé, utiliser le numéro de page
    if (!nomPage) {
        nomPage = "Page" + (i + 1);
    }
    
    var checkbox = scrollGroup.add("checkbox", undefined, nomPage);
    checkboxes.push({
        checkbox: checkbox,
        pageIndex: i,
        nomPage: nomPage
    });
}

// Boutons
var buttonGroup = dialog.add("group");
buttonGroup.alignment = "center";
var exportButton = buttonGroup.add("button", undefined, "Exporter");
var cancelButton = buttonGroup.add("button", undefined, "Annuler");

// Gestion des clics
exportButton.onClick = function() {
    try {
        // Récupérer les pages sélectionnées
        var selectedPages = [];
        for (var i = 0; i < checkboxes.length; i++) {
            if (checkboxes[i].checkbox.value) {
                selectedPages.push(checkboxes[i]);
            }
        }
        
        if (selectedPages.length === 0) {
            alert("Veuillez sélectionner au moins une page à exporter.");
            return;
        }
        
        // Export des pages sélectionnées
        for (var i = 0; i < selectedPages.length; i++) {
            var pageInfo = selectedPages[i];
            var page = doc.pages[pageInfo.pageIndex];
            var exportFile = new File(folderRS + "/" + pageInfo.nomPage + "_" + fileName + ".jpg");
            
            // Configuration des préférences d'export
            with(app.jpegExportPreferences) {
                jpegQuality = JPEGOptionsQuality.HIGH;
                exportResolution = 72;
                jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE;
                pageString = (pageInfo.pageIndex + 1).toString();
                exportingSpread = false;
                viewDocumentAfterExport = false;
                spreadsEnabled = false;
            }
            
            // Export de la page
            doc.exportFile(ExportFormat.JPG, exportFile, false);
        }
        
        alert("Export terminé avec succès !");
        dialog.close();
    } catch(e) {
        alert("Erreur pendant l'export : " + e.toString());
    }
}

cancelButton.onClick = function() {
    dialog.close();
}

// Affichage de la boîte de dialogue
dialog.show();