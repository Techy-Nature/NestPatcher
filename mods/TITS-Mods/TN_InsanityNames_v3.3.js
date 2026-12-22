/* TN Insanity names (Modv3.3): first names for headmates.
   A stand-in list of common English, Dutch, German and Finnish first names, until Neston's own list
   replaces it. Each name sits under the gender it is usually given; a headmate's gender follows
   the list their name came from. To swap the list, replace the two arrays and keep the shape. */
(function () {
    "use strict";
    window.tnInsanityNames = {
        source: "stand-in",
        female: [
            // English
            "Abigail", "Charlotte", "Eleanor", "Grace", "Hannah", "Isla", "Lily", "Rose", "Sophie", "Zoe",
            // Dutch
            "Anouk", "Femke", "Lotte", "Maaike", "Noor", "Saskia", "Sanne", "Fleur",
            // German
            "Anke", "Greta", "Heike", "Ilse", "Katja", "Liesel", "Mila", "Frieda",
            // Finnish
            "Aino", "Helmi", "Kaisa", "Lumi", "Minna", "Satu", "Tuuli", "Venla"
        ],
        male: [
            // English
            "Arthur", "Callum", "Elliot", "Henry", "Jack", "Leo", "Oliver", "Rowan", "Samuel", "Theo",
            // Dutch
            "Bram", "Daan", "Jasper", "Joost", "Pieter", "Ruben", "Sem", "Wouter",
            // German
            "Anton", "Felix", "Jonas", "Klaus", "Lukas", "Matthias", "Stefan", "Tobias",
            // Finnish
            "Aatu", "Eero", "Ilmari", "Juho", "Kalle", "Lauri", "Onni", "Veikko"
        ]
    };
})();
